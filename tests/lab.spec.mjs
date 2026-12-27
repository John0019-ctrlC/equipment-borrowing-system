import {test,expect,beforeAll,afterAll,vi} from 'vitest';
import {createRequire} from 'node:module';
import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import request from 'supertest';
const require=createRequire(import.meta.url);
require('dotenv').config({path:'.env.test'});
const name='equipment_test_'+randomBytes(6).toString('hex');
Object.assign(process.env,{NODE_ENV:'test',DB_NAME:name,DB_HOST:'127.0.0.1',DEMO_MODE:'1',IMPORT_LEGACY:'0',SESSION_SECRET:randomBytes(32).toString('hex'),RECAPTCHA_SITE_KEY:'',RECAPTCHA_SECRET_KEY:''});
const app=require('../app'), db=require('../data/db'), pool=require('../data/mysql').promisePool;
const {validPurpose}=require('../services/request-validation');
const {todayStr}=require('../services/borrowing');
const a=request.agent(app), b=request.agent(app), admin=request.agent(app);
let conn,item,path,id;
async function post(agent,url,data){
 const page=await agent.get('/recover');
 return agent.post(url).type('form').send({...data,_csrf:page.text.match(/name="_csrf" value="([^"]+)"/)[1]});
}
beforeAll(async()=>{
 conn=await require('mysql2/promise').createConnection({host:'127.0.0.1',user:process.env.DB_USER||'root',password:process.env.DB_PASS||'',port:process.env.DB_PORT||3306,multipleStatements:true});
 await conn.query('CREATE DATABASE '+name+' CHARACTER SET utf8mb4');
 await conn.changeUser({database:name});
 await conn.query(fs.readFileSync('db/schema.sql','utf8'));
 await db.load();require('../data/seed')();await db.flush();
 for(const [agent,n] of [[a,1],[b,2]]){
  const result=await post(agent,'/signup',{termsAccepted:'1',name:'Ana Test '+n,email:'ana'+n+'@example.test',schoolId:'LAB00'+n,course:'BSIT',password:'SampleMember12!',orgId:db.all('orgs')[0].id});
  expect(result.status).toBe(302);
 }
 await post(admin,'/login',{email:'admin@ccs.edu',password:'password123'});
 item=db.all('equipment')[0];path='/borrowing/new/'+item.id;
 id=db.insert('borrowings',{code:'BR-0001',userId:db.find('users',u=>u.schoolId==='LAB001').id,equipmentId:item.id,status:'pending',quantity:1,purpose:'Class video',dateNeeded:todayStr(),returnDate:todayStr()}).id;
 await db.flush();
});
afterAll(async()=>{await pool.end();if(conn){await conn.query('DROP DATABASE IF EXISTS '+name);await conn.end()}});
function evidence(n,actual){
 fs.writeFileSync('docs/evidence/TC-'+String(n).padStart(2,'0')+'.txt',new Date().toISOString()+' | automated | '+actual+'\n');
}
for(const [i,[value,valid]] of [['xxxx',false],['xxxxx',true],['x'.repeat(255),true],['x'.repeat(256),false],['',false],['x',false],['ñ',false],["O'Brien",true],['  abc  ',false],['  Class  ',true]].entries()){
 test('TC-'+(i+1)+' purpose '+value.length+' chars',()=>{expect(validPurpose(value)).toBe(valid);evidence(i+1,'length '+value.length+' valid='+valid)});
}
const form=purpose=>({quantity:'1',dateNeeded:todayStr(),returnDate:todayStr(),purpose,agree:'1'});
function check(n,title,run,status,match){
 test('TC-'+n+' '+title,async()=>{const res=await run(); expect(res.status).toBe(status);
 const result=res.headers.location||res.text;
 if(match) expect(result).toContain(match);
 evidence(n,title+' HTTP '+res.status+' '+(match||''));});
}
check(11,'health',()=>a.get('/health'),200,'{"status":"ok"}');
check(12,'valid submission',()=>post(a,path,form('Video class')),303,'/equipment');
check(13,'invalid retained',()=>post(a,path,form('abcd')),422,'>abcd</textarea>');
check(14,'anonymous',()=>request(app).get('/borrowing/mine'),302,'/login');
check(15,'other student',()=>b.get('/borrowing/mine/'+id),404);
check(16,'admin only',()=>a.get('/operations'),403);
check(17,'own record',()=>a.get('/borrowing/mine/'+id),200,'BR-0001');
check(18,'missing token',()=>a.post(path).type('form').send(form('Video class')),403);
check(19,'export',()=>admin.get('/operations/report.csv'),200,'BR-0001');
check(20,'inventory',()=>admin.get('/operations'),200,'Send for service');
check(21,'bad quantity',()=>post(a,path,{...form('Video class'),quantity:'6'}),422,'Enter a quantity');
check(22,'admin review',()=>admin.get('/borrowing/requests'),200,'BR-0001');

check(24,'invalid login',()=>post(request.agent(app),'/login',{email:'ana1@example.test',password:'incorrect'}),401,'Invalid email or password.');
test('TC-25 inventory add, edit and remove',async()=>{
 async function upload(url,fields){
  const token=(await admin.get('/recover')).text.match(/name="_csrf" value="([^"]+)"/)[1];
  const response=await admin.post(url).field('_csrf',token).field(fields);
  expect(response.status).toBe(302);
 }
 const fields={name:'Demo tripod',category:'Tools',quantity:'2'};
 await upload('/equipment',fields);
 const tripod=db.find('equipment',e=>e.name===fields.name);
 expect(tripod.available).toBe(2);
 expect((await a.get('/dashboard')).text).toContain('Demo tripod');
 await upload('/equipment/'+tripod.id+'/edit',{...fields,total:'0'});
 await upload('/equipment/'+tripod.id+'/edit',{...fields,total:'3'});
 expect(db.byId('equipment',tripod.id).available).toBe(3);
 expect((await a.get('/dashboard')).text).toContain('Restocked');
 await post(admin,'/equipment/'+tripod.id+'/delete',{});
 expect(db.byId('equipment',tripod.id)).toBeUndefined();
 evidence(25,'Multipart inventory creation 2, edit 3, deletion verified');
});
test('TC-26 declined request visible to owner without reserving units',async()=>{
 const before=db.byId('equipment',item.id).available;
 await post(admin,'/borrowing/requests/'+id+'/decision',{decision:'reject',comment:'Schedule conflict'});
 const result=await a.get('/borrowing/mine?tab=closed');
 expect(result.text).toContain('Schedule conflict');
 expect((await b.get('/borrowing/mine?tab=closed')).text).not.toContain('Schedule conflict');
 expect(db.byId('equipment',item.id).available).toBe(before);
 evidence(26,'Declined BR-0001 visible to owner only and inventory unchanged');
});
test('TC-27 officer and adviser review',async()=>{
 const officer=request.agent(app),adviser=request.agent(app);
 for(const [agent,role] of [[officer,'officer'],[adviser,'adviser']]){
  expect((await post(agent,'/login',{email:role+'@ccs.edu',password:'password123'})).status).toBe(302);
 }
 await post(officer,'/approvals',{type:'Activity plan',title:'Science fair',details:'Sound check',amount:'0'});
 const plan=db.all('approvals').at(-1);
 await post(adviser,'/approvals/'+plan.id+'/decision',{decision:'approved'});
 expect(db.byId('approvals',plan.id).status).toBe('approved');
 evidence(27,'Officer plan approved by adviser');
});
test('TC-28 announcement and notifications',async()=>{
 await post(admin,'/announcements',{title:'Lab notice',message:'Room 41'});
 expect((await a.get('/notifications')).text).toContain('Lab notice');
 expect((await post(a,'/notifications/read-all',{})).status).toBe(302);
 expect(db.find('users',u=>u.schoolId==='LAB001').readNotifications.length).toBeGreaterThan(0);
 evidence(28,'Lab notice delivered and read status saved');
});

// Provider tests use disposable settings and never transmit a token to Google.
test('TC-30 Google sign-in starts locally and cancellation returns to login',async()=>{
  const guest=request.agent(app);
  try {
    vi.stubEnv('GOOGLE_CLIENT_ID','local-test.apps.googleusercontent.com');
    vi.stubEnv('GOOGLE_CLIENT_SECRET','test-only');
    vi.stubEnv('GOOGLE_REDIRECT_URI','http://localhost:3001/auth/google/callback');
    const result=await guest.get('/auth/google');
    expect(result.status).toBe(302);
    const url=new URL(result.headers.location);
    expect(url.hostname).toBe('accounts.google.com');
    expect(url.searchParams.get('redirect_uri')).toBe(process.env.GOOGLE_REDIRECT_URI);
    expect(url.searchParams.get('hd')).toBe('cspc.edu.ph');
    const state=url.searchParams.get('state');
    expect(state).toBeTruthy();
    const cancel=await guest.get('/auth/google/callback').query({state,error:'access_denied'});
    expect(cancel.headers.location).toBe('/login');
    expect((await guest.get('/login')).text).toContain('Google sign-in was cancelled');
    expect((await guest.get('/dashboard')).headers.location).toBe('/login');
    evidence(30,'Google URL, callback, school domain and cancelled login checked locally. No Google account used.');
  } finally { vi.unstubAllEnvs(); }
});

for(const [id,route] of [[31,'/login'],[32,'/signup']]){
  test('TC-'+id+' rejected CAPTCHA on '+route,async()=>{
    const guest=request.agent(app);
    const count=db.all('users').length;
    try {
      vi.stubEnv('RECAPTCHA_SITE_KEY','example-site');
      vi.stubEnv('RECAPTCHA_SECRET_KEY','example-secret');
      const verify=vi.fn(async()=>({ok:true,json:async()=>({success:false})}));
      vi.stubGlobal('fetch',verify);
      const response=await post(guest,route,{email:'ana1@example.test',password:'SampleMember12!'});
      expect(verify).toHaveBeenCalledOnce();
      expect(response.status).toBe(400);
      expect(response.text).toContain('Please complete the reCAPTCHA check');
      expect(db.all('users').length).toBe(count);
      expect((await guest.get('/dashboard')).headers.location).toBe('/login');
      evidence(id,route+' HTTP 400 with simulated CAPTCHA rejection. User count unchanged and dashboard redirects to login.');
    } finally { vi.unstubAllGlobals(); vi.unstubAllEnvs(); }
  });
}

for(const [id,size,status] of [[33,7,400],[34,8,302],[35,72,302],[36,73,400]]){
  test('TC-'+id+' signup password boundary '+size,async()=>{
    const email='boundary'+id+'@example.test';
    const response=await post(request.agent(app),'/signup',{
      termsAccepted:'1',name:"  Peña O'Brien  ",schoolId:'BOUND'+id,course:'BSIT',email,
      password:'x'.repeat(size),orgId:db.all('orgs')[0].id
    });
    expect(response.status).toBe(status);
    const user=db.find('users',u=>u.email===email);
    if(status===302) expect(user.name).toBe("Peña O'Brien");
    else expect(user).toBeFalsy();
    evidence(id,'ASCII password length '+size+' returned '+status+' and expected account state confirmed.');
  });
}

test('GitHub integration: events, QR, attendance persistence, reports and compliance',async()=>{
  const officer=request.agent(app), adviser=request.agent(app);
  for (const [agent,role] of [[officer,'officer'],[adviser,'adviser']]) {
    await post(agent,'/login',{email:role+'@ccs.edu',password:'password123'});
  }
  for (const agent of [a,officer,admin,adviser]) {
    expect((await agent.get('/events')).status).toBe(200);
    expect((await agent.get('/dashboard')).status).toBe(200);
  }
  const form={title:'Equipment training',date:'2035-08-05',time:'09:00',venue:'Room A',limit:'10'};
  await post(officer,'/events',form);
  const event=db.find('events',e=>e.title===form.title);
  expect(event).toBeTruthy();
  const path='/events/'+event.id;
  expect((await admin.get(path+'/edit')).status).toBe(200);
  await post(admin,path+'/edit',{...form,venue:'Room B',status:'open'});
  expect(db.byId('events',event.id).venue).toBe('Room B');
  expect((await a.get(path)).status).toBe(200);
  await post(a,path+'/register',{});
  expect((await a.get('/attendance/my-qr/'+event.id)).text).toContain('data:image/png');
  const check='/attendance/'+event.id;
  expect((await officer.get(check)).status).toBe(200);
  const token=require('../services/qr').makeToken(event.id,db.find('users',u=>u.schoolId==='LAB001').id);
  expect((await post(officer,check+'/checkin',{token})).body.ok).toBe(true);
  expect((await post(officer,check+'/checkin',{token})).body.ok).toBe(false);
  expect((await post(officer,check+'/checkin',{schoolId:'LAB002'})).body.ok).toBe(true);
  expect((await officer.get(check+'/export.csv')).text).toContain('LAB001');
  expect((await a.get(check)).status).toBe(403);
  await post(officer,path+'/complete',{});
  await post(officer,'/reports',{eventId:event.id,summary:'Completed',outcome:'Ready',budgetSpent:'0'});
  expect(db.find('reports',r=>r.eventId===event.id)).toBeTruthy();
  for (const agent of [adviser,admin]) {
    expect((await agent.get('/reports')).status).toBe(200);
    expect((await agent.get('/compliance')).status).toBe(200);
  }
  expect((await a.get('/reports')).status).toBe(403);
});

test('legacy relational copy previews safely, preserves IDs and refuses overwrite',async()=>{
  const migrate=require('../scripts/import-relational');
  const schema=require('../data/schema');
  const target=name+'_copy';
  await conn.query('CREATE DATABASE ??',[target]);
  try {
    await conn.query('CREATE TABLE ??.app_state LIKE app_state',[target]);
    for(const def of Object.values(schema)){
      const cols=[def.pk,...Object.values(def.fields).map(([column])=>column)];
      await conn.query('CREATE TEMPORARY TABLE ?? ('+cols.map(()=> '?? VARCHAR(255)').join(',')+')',[def.table,...cols]);
    }
    await conn.query("INSERT INTO users(user_id,role,active) VALUES ('13','admin','1')");
    await conn.query("INSERT INTO categories(category_id,category_name) VALUES ('7','Tools')");
    await conn.query("INSERT INTO equipment(equipment_id,category_id,total,available) VALUES ('4','7','3','2')");
    await conn.query("INSERT INTO borrow_requests(request_id,user_id,equipment_id,status) VALUES ('5','13','4','Approved')");
    expect((await migrate(conn,name,target)).borrowings).toBe(1);
    expect((await conn.query('SELECT * FROM ??.app_state',[target]))[0]).toHaveLength(0);
    await migrate(conn,name,target,true);
    const [rows]=await conn.query('SELECT * FROM ??.app_state',[target]);
    const records=Object.fromEntries(rows.map(row=>[row.collection_name,JSON.parse(row.payload)]));
    expect(records.equipment[0]).toMatchObject({category:'Tools',total:3,available:2});
    expect(records.borrowings[0]).toMatchObject({id:'5',userId:'13',equipmentId:'4',status:'approved'});
    await expect(migrate(conn,name,target,true)).rejects.toThrow('empty');
    expect((await conn.query('SELECT * FROM borrow_requests'))[0]).toHaveLength(1);
  } finally {
    await conn.query('DROP DATABASE ??',[target]);
    for(const def of Object.values(schema)) await conn.query('DROP TEMPORARY TABLE IF EXISTS ??',[def.table]);
  }
});

test('Signup displays the terms and rejects missing consent',async()=>{
  const guest=request.agent(app);
  expect((await guest.get('/signup')).text).toContain('id="terms-dialog"');
  const res=await post(guest,'/signup',{name:'Example',schoolId:'CHECK123',course:'BSIT',
    email:'check123@example.test',password:'exampleTest123',orgId:db.all('orgs')[0].id});
  expect(res.status).toBe(400);
  expect(res.text).toContain('Please review and agree');
  expect(db.find('users',u=>u.schoolId==='CHECK123')).toBeFalsy();
});

test('Member can toggle a visible announcement reaction',async()=>{
  const entry=db.find('announcements',x=>x.title==='Lab notice');
  const link='/announcements/'+entry.id+'/like';
  expect((await post(a,link,{})).status).toBe(302);
  expect((await a.get('/dashboard')).text).toContain('Unlike');
  expect((await post(admin,link,{})).status).toBe(403);
  expect((await post(a,link,{})).status).toBe(302);
  expect(db.filter('announcementReactions',r=>r.announcementId===entry.id)).toHaveLength(0);
});

// Lab 1.2. Agents A and B are generated accounts in the disposable test schema.
for (const [label, fields, message] of [
  ['501-character notes', {notes:'n'.repeat(501)}, 'Notes cannot exceed 500 characters'],
  ['fractional units', {quantity:'1.5'}, 'Enter a quantity'],
  ['missing rules acknowledgement', {agree:''}, 'You must acknowledge'],
  ['zero units', {quantity:'0'}, 'Enter a quantity'],
]) {
  test('Lab 1.2 rejects '+label+' without changing requests or stock',async()=>{
    const before=db.all('borrowings').length;
    const stock=db.byId('equipment',item.id).available;
    const res=await post(b,path,{...form('Class recording'),...fields});
    expect(res.status).toBe(422);
    expect(res.text).toContain(message);
    expect(db.all('borrowings')).toHaveLength(before);
    expect(db.byId('equipment',item.id).available).toBe(stock);
  });
}

test('Lab 1.2 preserves 500-character notes and isolates the student request',async()=>{
  const notes='ñ'.repeat(500);
  const purpose="O'Brien class recording";
  const before=db.all('borrowings').length;
  const stock=db.byId('equipment',item.id).available;
  const res=await post(b,path,{...form('  '+purpose+'  '),notes});
  expect(res.status).toBe(303);
  expect(db.all('borrowings')).toHaveLength(before+1);
  const loan=db.all('borrowings').at(-1);
  expect(loan).toMatchObject({notes,purpose,status:'pending',quantity:1,
    userId:db.find('users',u=>u.schoolId==='LAB002').id});
  expect(db.byId('equipment',item.id).available).toBe(stock);
  expect((await b.get('/borrowing/mine/'+loan.id)).status).toBe(200);
  expect((await a.get('/borrowing/mine/'+loan.id)).status).toBe(404);
});
