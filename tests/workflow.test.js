require('dotenv').config({path:'.env.test'});
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mysql = require('mysql2/promise');
const name = 'equipment_test_' + crypto.randomBytes(6).toString('hex');
Object.assign(process.env,{DB_NAME:name,DB_HOST:'127.0.0.1',NODE_ENV:'test',DEMO_MODE:'1',IMPORT_LEGACY:'0',
  SESSION_SECRET:crypto.randomBytes(32).toString('hex'),RECAPTCHA_SITE_KEY:'',RECAPTCHA_SECRET_KEY:''});
const app = require('../app');
const db = require('../data/db');
const pool = require('../data/mysql').promisePool;

test('Equipment borrowing integration',async t=>{
  const conn = await mysql.createConnection({host:'127.0.0.1',port:process.env.DB_PORT||3306,
    user:process.env.DB_USER||'root',password:process.env.DB_PASS||'',connectTimeout:3000});
  await conn.query('CREATE DATABASE '+name);
  const server = app.listen(0,'127.0.0.1');
  t.after(async()=>{
    server.close();
    await pool.end();
    await conn.query('DROP DATABASE '+name);
    await conn.end();
  });
  await db.load();
  require('../data/seed')();
  await db.flush();
  function client(){
    let cookie='';
    return async (path,body,status=body?302:200)=>{
      if(body){
        const token=await fetch('http://127.0.0.1:'+server.address().port+'/recover',{headers:{cookie}});
        if(token.headers.has('set-cookie')) cookie=token.headers.get('set-cookie').split(';')[0];
        body={...body,_csrf:(await token.text()).match(/name="_csrf" value="([^"]+)"/)[1]};
      }
      const result = await fetch('http://127.0.0.1:'+server.address().port+path,{
        method:body?'POST':'GET',redirect:'manual',headers:{cookie},body:body?new URLSearchParams(body):undefined});
      if(result.headers.has('set-cookie')) cookie=result.headers.get('set-cookie').split(';')[0];
      const text=await result.text();
      assert.equal(result.status,status,path+' '+text.slice(0,120));
      return text;
    };
  }
  const admin=client(), member=client();
  const login=(who,password='password123')=>({email:who+'@ccs.edu',password});
  await admin('/login',login('admin'));
  await member('/login',login('member'));
  const item=db.all('equipment')[0].id;
  const stock=()=>db.byId('equipment',item);
  const last=()=>db.all('borrowings').at(-1);
  const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE');};
  const request={quantity:3,dateNeeded:day(0),returnDate:day(2),purpose:'Class project',agree:'yes'};
  const create='/borrowing/new/'+item;
  await t.test('initial staff account and organization without demo mode',async()=>{
    const accounts=db.all('users').splice(0);
    const orgs=db.all('orgs').splice(0);
    Object.assign(process.env,{DEMO_MODE:'0',ADMIN_EMAIL:'office@example.test',ADMIN_PASSWORD:crypto.randomBytes(16).toString('hex')});
    require('../data/seed')();
    assert.equal(db.all('users').length,1);
    assert.equal(db.all('users')[0].role,'admin');
    assert.ok(db.all('orgs').length);
    db.all('users').splice(0,1,...accounts);
    db.all('orgs').splice(0,1,...orgs);
    await db.flush();
  });
  await t.test('views and access controls',async()=>{
    for(const path of ['/dashboard','/equipment','/operations','/borrowing/requests','/borrowing/records','/members']) await admin(path);
    for(const path of ['/dashboard','/equipment','/borrowing/mine','/recover']) await member(path);
    await member('/operations',null,403);
    await member('/operations/report.csv',null,403);
  });
  await t.test('invalid dates and amounts',async()=>{
    for(const invalid of [{dateNeeded:day(-1)},{returnDate:'2030-02-30'},{returnDate:day(9)},{quantity:0},{quantity:6}])
      await member(create,{...request,...invalid},422);
    assert.equal(last(),undefined);
  });
  await t.test('pending and reserved cancellations',async()=>{
    for(const reserve of [false,true]){
      await member(create,request,303);
      if(reserve) await admin('/borrowing/requests/'+last().id+'/decision',{decision:'approve'});
      await member('/borrowing/'+last().id+'/cancel',{});
      assert.equal(last().status,'cancelled');
      assert.equal(stock().available,5);
    }
  });
  await member(create,request,303);
  const b='/borrowing/'+last().id, a='/borrowing/requests/'+last().id;
  await t.test('second SQL write failure rolls back approval and stock',async()=>{
    await conn.query("CREATE TRIGGER "+name+".fail BEFORE UPDATE ON "+name+".app_state FOR EACH ROW BEGIN IF NEW.collection_name='borrowings' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='intentional rollback'; END IF; END");
    try { await admin(a+'/decision',{decision:'approve'},503); }
    finally { await conn.query('DROP TRIGGER '+name+'.fail'); }
    assert.equal(stock().available,5);
    await db.load();
    assert.equal(stock().available,5);
    assert.equal(last().status,'pending');
    await admin('/login',login('admin'));
  });
  await t.test('approval, handover, receipt and extension decisions',async()=>{
    await admin(a+'/decision',{decision:'approve'});
    assert.equal(stock().available,2);
    await admin(a+'/handover',{});
    await member(b+'/cancel',{},409);
    await member(b+'/confirm-receipt',{});
    await member('/borrowing/mine');
    await admin(a);
    await admin('/borrowing/requests');
    for (const decision of ['reject','approve']){
      await member(b+'/extension',{until:day(4)});
      assert.equal(last().extensionRequested,true);
      await admin('/operations');
      await admin(b+'/extension-review',{decision});
      assert.equal(last().returnDate,day(decision==='approve'?4:2));
    }
  });
  await t.test('daily overdue reminders',async()=>{
    const user=db.find('users',u=>u.role==='member');
    db.update('borrowings',last().id,{returnDate:day(-1)});
    await db.flush();
    const reminders=now=>require('../services/notifications').buildNotifications(user,now).find(n=>n.id.startsWith('late-'));
    assert.notEqual(reminders(new Date()).id,reminders(new Date(Date.now()+86400000)).id);
  });
  await t.test('inspection, duplicate confirmation, repairs and export',async()=>{
    await member(b+'/report-return',{condition:'lost',incident:'1 missing and 1 damaged'});
    assert.match(await admin('/operations'),/1 missing/);
    if (process.env.CHECK_BROWSER === '1') await require('./browser')(server.address().port);
    await admin(a+'/confirm-return',{decision:'inspect',lost:4});
    assert.equal(last().status,'approved');
    await admin(a+'/confirm-return',{decision:'inspect',lost:1,damaged:1});
    await admin(a+'/confirm-return',{decision:'good'});
    assert.deepEqual([stock().available,stock().total,stock().maintenance],[3,4,1]);
    for(const decision of ['restore','maintenance','restore']) await admin('/operations/service/'+item,{decision,units:1});
    await db.load();
    assert.equal(stock().available,4);
    assert.match(await admin('/operations/report.csv'),/returned/);
    assert.ok(db.all('audit').some(r=>r.path.endsWith('confirm-return')));
    await admin('/borrowing/records');
  });
  await t.test('one-time password recovery revokes prior sessions',async()=>{
    await admin('/operations/code',{email:'member@ccs.edu'});
    const code=(await admin('/operations')).match(/<code>([\w-]{32})<\/code>/)[1];
    const reset={code,password:'testing-recovery-123'};
    const guest=client();
    await guest('/recover',reset);
    await member('/dashboard',null,302);
    await guest('/recover',reset,400);
    await guest('/login',login('member',reset.password));
    await guest('/dashboard');
  });
});
