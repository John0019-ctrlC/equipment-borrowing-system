const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process'),crypto=require('crypto'),assert=require('assert');
const name='equipment_test_'+crypto.randomBytes(5).toString('hex'),url='http://127.0.0.1:33551',dir='docs/deployment/';
const env={...process.env,PORT:'33551',HOST:'127.0.0.1',DB_HOST:'127.0.0.1',DB_NAME:name,GOOGLE_CLIENT_ID:'',RECAPTCHA_SITE_KEY:'',DEMO_MODE:'1',NODE_ENV:'development',SESSION_SECRET:crypto.randomBytes(32).toString('hex')};
let server,browser,conn;
async function start(){
 server=cp.spawn(process.execPath,['server.js'],{env,stdio:'inherit'});
 for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,200));try{if((await fetch(url+'/health')).ok)return}catch{}}
 throw Error('Startup failed');
}
async function stop(){if(server&&server.exitCode===null&&!server.killed){const p=new Promise(r=>server.once('exit',r));server.kill();await p}}
async function run(){
 conn=await require('mysql2/promise').createConnection({host:'127.0.0.1',port:env.DB_PORT,user:env.DB_USER||'root',password:env.DB_PASS||''});
 await conn.query('CREATE DATABASE '+name);
 await start();

 browser=await chromium.launch({channel:'msedge'});
 const problems=[];
 async function open(){
  const p=await browser.newPage({baseURL:url});p.setDefaultTimeout(3500);
  await p.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort());
  p.on('dialog',d=>d.accept(d.type()==='prompt'?'https://example.org':undefined));
  p.on('pageerror',e=>problems.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&r.request().isNavigationRequest())problems.push(r.status()+' '+r.url())});
  return p;
 }
 async function login(role){
 const p=await open();await p.goto('/login');await p.fill('#email',role+'@ccs.edu');await p.fill('#password','password123');await p.click('button[type=submit]');await p.waitForURL('**/dashboard');return p}
 const guest=await open();
 for(const route of ['/', '/signup']){
  await guest.goto(route);
  if(route==='/') {
    assert(await guest.evaluate(()=>Boolean(window.THREE?.OrbitControls)));
    if (await guest.locator('#canvas-container canvas').count()) {
      await guest.click('#carousel-dots button[data-index="2"]');
      await guest.waitForSelector('#carousel-dots button.is-active[data-index="2"]');
    } else assert.match(await guest.locator('#viewport-frame').innerText(), /unavailable/);
  }
  await guest.click('#open-terms');
  await guest.waitForSelector('#terms-dialog[open]');
  await guest.click('#close-terms');
  assert.equal(await guest.locator('#terms-dialog').isVisible(),false);
 }
 await guest.close();
 const [a,s,o,v]=await Promise.all(['admin','member','officer','adviser'].map(login));
 const text=async(p,t)=>p.locator('main').getByText(t,{exact:false}).first().waitFor();
 const click=async(p,q)=>p.locator(q).first().click();
 const data=async key=>JSON.parse((await conn.execute('SELECT payload FROM '+name+'.app_state WHERE collection_name=?',[key]))[0][0].payload);
 const last=async()=> (await data('borrowings')).at(-1);
 async function group(title,fn){
  try{await fn();console.log('PASS',title)}catch(e){console.error('FAIL',title,e.stack.slice(0,550));process.exitCode=1}
 }
 for(const [p,role] of [[a,'admin'],[s,'student'],[o,'officer'],[v,'adviser']])await group(role+' navigation, shortcuts, theme, sidebar, alerts',async()=>{
  const links=await p.locator('.nav-item,.stat-card,.dashboard-page a,.help-btn,.app-footer a').evaluateAll(els=>[...new Set(els.map(e=>e.href))]);
  for(const href of links){const response=await p.goto(href);assert.equal(response.status(),200);assert(!p.url().endsWith('/login'))}
  await p.goto('/dashboard');
  for(const selector of ['.theme-toggle','.sidebar-toggle','[data-notification-toggle]','[data-account-toggle]']){
   const el=p.locator(selector),att=selector==='.theme-toggle'?'aria-pressed':'aria-expanded',value=await el.getAttribute(att);
   await el.click();assert.notEqual(await el.getAttribute(att),value);await el.click();assert.equal(await el.getAttribute(att),value);
  }
  await p.click('[data-notification-toggle]');await p.click('.notification-dropdown__all');await p.waitForURL('**/notifications');
  if(await p.locator('.notification-mark-read').count())await click(p,'.notification-mark-read');
  if(await p.locator('[action="/notifications/read-all"]').count())await p.click('[action="/notifications/read-all"] button');
 });
 await group('inventory add, close, cancel, edit, save, remove',async()=>{
  await a.goto('/equipment');for(const b of ['#close-add','#cancel-add']){await a.click('#open-add');await a.click(b)}
  await a.click('#open-add');await a.fill('#a-name','QA Lamp');await a.fill('#a-cat','Studio');await a.fill('#a-qty','3');await a.click('#add-dialog button[type=submit]');
  const row=a.locator('tr').filter({has:a.locator('input[value="QA Lamp"]')});
  await row.locator('[data-edit-equipment]').click();assert(await row.locator('[name=name]').evaluate(e=>document.activeElement===e));
  await row.locator('[name=name]').fill('Changed');await row.locator('[data-cancel-equipment]').click();assert.equal(await row.locator('[name=name]').inputValue(),'QA Lamp');
  await row.locator('[data-edit-equipment]').click();await row.locator('[name=total]').fill('4');await row.locator('[data-save-equipment]').click();
  assert.equal((await data('equipment')).at(-1).total,4);await row.locator('.btn-danger').click();assert(!(await data('equipment')).some(e=>e.name==='QA Lamp'));
 });
 for(const [p,role] of [[a,'admin'],[o,'officer']])await group(role+' member management',async()=>{
  await p.goto('/members');await p.click('details.card summary');
  for(const [key,val] of Object.entries({name:'QA '+role,email:role+'@example.test',course:'IT',schoolId:'QA-'+role}))await p.fill('#'+key,val);
  await p.click('.grid-form button');await p.fill('.search-row input','QA-'+role);await p.click('.search-row button');
  const row=p.locator('tr').filter({hasText:'QA-'+role});
  await row.locator('[data-edit-member]').click();await row.locator('[data-cancel-member]').click();await row.locator('[data-edit-member]').click();await row.locator('[name=course]').fill('Science');await row.locator('[data-save-member]').click();
  assert.equal((await data('users')).at(-1).course,'Science');await row.locator('.btn-danger').click();assert.equal((await data('users')).at(-1).active,false);
 });
 await group('admin announcements draft, format, edit, publish, pin, archive, delete',async()=>{
  await a.goto('/announcements');await a.click('[data-create-announcement]');await a.click('[data-close-announcement]');await a.click('[data-create-announcement]');
  await a.fill('#announcement-title','Lab bulletin');
  for(const key of ['bold','italic','number','bullet','link']){
   await a.fill('#announcement-message','Test');await a.locator('#announcement-message').selectText();await a.click('[data-format='+key+']');assert.notEqual(await a.inputValue('#announcement-message'),'Test');
  }
  await a.fill('#announcement-message','Projector training');await a.click('button[value=draft]');
  const row=a.locator('tr').filter({hasText:'Lab bulletin'});
  await row.locator('[data-edit-announcement]').click();await a.click('button[value=live]');
  await s.goto('/announcements');await text(s,'Lab bulletin');
  for(const action of ['pin','pin','archive','delete'])await row.locator('form[action$="/'+action+'"] button').click();
  assert(!(await data('announcements')).some(e=>e.title==='Lab bulletin'));
 });
 await group('officer bulletin and student feed',async()=>{
  await o.goto('/announcements');await o.click('[data-open-announcement-form]');await o.fill('#announcement-title','Office hours');await o.fill('#announcement-message','Monday afternoon');await o.click('#post-announcement button[type=submit]');
  await s.goto('/announcements');await text(s,'Office hours');
 });
 for(const decision of ['approved','rejected'])await group('officer submits, adviser '+decision,async()=>{
  await o.goto('/approvals');await o.click('details summary');await o.fill('#title','Trip '+decision);await o.fill('#details','Lecture equipment');await o.click('form[action="/approvals"] button');
  await v.goto('/approvals?status=pending');const row=v.locator('tr').filter({hasText:'Trip '+decision});await row.locator('[name=note]').fill('Reviewed');await row.locator('button[value='+decision+']').click();
  assert.equal((await data('approvals')).at(-1).status,decision);
 });
 const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')};
 async function borrow(p){
  await p.goto('/equipment');await p.fill('#catalog-search-input','Projector');await p.click('.catalog-search button');await p.click('[data-borrow-item]');await p.click('[data-close-borrow]');await p.click('[data-borrow-item]');
  for(const n of ['1','-1'])await p.click('[data-quantity-change="'+n+'"]');
  await p.fill('#borrow-return-date',day(1));await p.fill('#borrow-purpose','Lab recording');await p.check('[name=agree]');await p.click('#catalog-borrow-form button[type=submit]');await p.getByText('Track request').click();await text(p,'Pending approval');return (await last()).code;
 }
 async function review(code){
  await a.goto('/borrowing/requests');await a.fill('[name=q]',code);await a.click('.request-search button');await a.click('[data-code="'+code+'"]');await a.locator('#request-detail-dialog').waitFor();
 }
 await group('officer borrowing and cancellation',async()=>{
  await borrow(o);await o.goto('/borrowing/mine?tab=pending');await click(o,'form[action$="/cancel"] button');assert.equal((await last()).status,'cancelled');
 });
 await group('student rejection and reason',async()=>{
  await review(await borrow(s));await a.fill('#request-admin-comment-input','Schedule conflict');await a.click('button[value=reject]');
  await s.goto('/borrowing/mine?tab=closed');await text(s,'Schedule conflict');
 });
 await group('approved cancellation and status dialog',async()=>{
  const code=await borrow(s);await review(code);await a.click('button[value=approve]');
  await s.goto('/borrowing/mine?tab=action');await click(s,'form[action$="/cancel"] button');
  await review(code);await text(a,'No handover is needed');await click(a,'[data-close-request]');
 });
 await group('approval, handover, receipt, extensions, return and records',async()=>{
  const code=await borrow(s);await review(code);await a.click('button[value=approve]');await review(code);await a.click('#request-handover-form button');
  await s.goto('/borrowing/mine?tab=action');await s.click('form[action$="/confirm-receipt"] button');
  for(const decision of ['reject','approve']){
   await s.goto('/borrowing/mine');await s.fill('[name=until]',day(3));await s.click('[action$="/extension"] button');
   await a.goto('/operations');await a.click('form[action$="/extension-review"] button[value='+decision+']');assert.equal((await last()).extensionResult,decision==='approve'?'approved':'declined');
  }
  await s.goto('/borrowing/mine');await s.selectOption('[name=condition]','damaged');await s.fill('[name=incident]','Lens check');await s.click('[action$="/report-return"] button');
  await review(code);await a.click('#request-return-form a');await a.fill('[name=damaged]','1');await a.click('[value=inspect]');assert.equal((await last()).status,'returned');
  await a.goto('/borrowing/records');await a.locator('tr').filter({hasText:code}).locator('a').click();await text(a,'Lens check');
 });
 await group('maintenance, restore, CSV and print action',async()=>{
  await a.goto('/operations');const item=(await data('equipment'))[0];const service=a.locator('form[action$="/service/'+item.id+'"]');
  for(const decision of ['maintenance','restore'])await service.locator('[value='+decision+']').click();
  assert.equal((await data('equipment'))[0].available,item.available);
  const file=a.waitForEvent('download');await a.click('a[href$=".csv"]');assert.equal((await file).suggestedFilename(),'borrowings.csv');
  await a.evaluate(()=>{window.print=()=>window.printRequested=true});await a.click('#report button');assert(await a.evaluate(()=>window.printRequested));
 });
 await group('admin code and student password reset',async()=>{
  await a.goto('/operations');await a.fill('#recovery input[type=email]','member@ccs.edu');await a.click('#recovery button');const code=await a.innerText('#recovery code');
  const guest=await open();await guest.goto('/login');await guest.click('a[href="/recover"]');await guest.fill('[name=code]',code);await guest.fill('[name=password]','NewDemoSecret123');await guest.click('form button');
  await guest.fill('#email','member@ccs.edu');await guest.fill('#password','NewDemoSecret123');await guest.click('button[type=submit]');await guest.waitForURL('**/dashboard');
  await s.goto('/dashboard');await s.waitForURL('**/login');
  await guest.click('[data-account-toggle]');await guest.click('.account-logout__button');await guest.waitForURL('**/login');
 });
 assert.deepEqual(problems,[]);console.log('No browser exceptions or failed page requests');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();await stop();if(conn){await conn.query('DROP DATABASE IF EXISTS '+name);await conn.end()}});
