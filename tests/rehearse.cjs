const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process'),crypto=require('crypto'),assert=require('assert');
const name='equipment_test_'+crypto.randomBytes(5).toString('hex'),url='http://127.0.0.1:33519',dir='docs/deployment/';
const env={...process.env,PORT:'33519',HOST:'127.0.0.1',DB_HOST:'127.0.0.1',DB_NAME:name,DEMO_MODE:'1',NODE_ENV:'development',SESSION_SECRET:crypto.randomBytes(32).toString('hex')};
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
 for(const path of ['/health','/borrowing/mine']) fs.appendFileSync(dir+'curl.txt',cp.execFileSync('curl.exe',['-si',url+path]).toString().replace(/^Set-Cookie:.*$/gmi,'[cookie omitted]')+'\n');
 browser=await chromium.launch({channel:'msedge'});
 async function page(){const p=await browser.newPage();p.setDefaultTimeout(4500);await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());return p}
 const snap=(p,n)=>p.screenshot({path:dir+n+'.png',fullPage:true});
 const s=await page();await s.goto(url+'/signup');
 for(const [k,v] of Object.entries({name:'Ana Test',email:'ana@example.test',password:'SampleMember12!',schoolId:'LAB021',course:'BSIT'}))await s.fill('#'+k,v);
 await s.selectOption('#orgId',{index:1});await s.check('#termsAccepted');await s.click('button[type=submit]');await s.waitForURL('**/dashboard');await snap(s,'signup');
 await stop();await start();await s.reload();assert(s.url().endsWith('/dashboard'));await snap(s,'restart');
 async function login(role){
 const p=await page();await p.goto(url+'/login');await p.fill('#email',role+'@ccs.edu');await p.fill('#password','password123');await p.press('#password','Enter');await p.waitForURL('**/dashboard');await snap(p,role);return p}
 const keyboard=await page();await keyboard.goto(url+'/login');await keyboard.focus('#email');await keyboard.keyboard.type('admin@ccs.edu');await keyboard.keyboard.press('Tab');await keyboard.keyboard.type('password123');await keyboard.keyboard.press('Tab');await keyboard.keyboard.press('Enter');await keyboard.waitForURL('**/dashboard');await keyboard.screenshot({path:'docs/evidence/TC-23.png'});
 const a=await login('admin');
 await s.goto(url+'/equipment');
 await s.fill('#catalog-search-input','Projector');await s.press('#catalog-search-input','Enter');
 await s.locator('[data-borrow-item]').first().waitFor();
 await s.click('.catalog-switch a');await snap(s,'available');
 await s.locator('[data-borrow-item]').first().click();
 for(const k of ['date-needed','return-date'])await s.fill('#borrow-'+k,new Date().toLocaleDateString('sv-SE'));
 await s.fill('#borrow-purpose','Class video');await s.check('[name=agree]');await snap(s,'request');
 await s.click('#catalog-borrow-form button[type=submit]');await s.getByText(/BR-0001 submitted/).waitFor();await snap(s,'submit');
 await s.getByText('Track request').click();await s.getByText('Pending approval').waitFor();await snap(s,'tracking');
 await s.setViewportSize({width:390,height:844});await snap(s,'tracking-phone');await s.setViewportSize({width:1280,height:720});
 await a.goto(url+'/borrowing/requests');await a.click('[data-view-request]');await snap(a,'review');await a.click('[value=approve]');
 await s.goto(url+'/borrowing/mine?tab=action');await s.getByText('BR-0001').first().waitFor();await snap(s,'approved');
 await s.click('[data-account-toggle]');await s.click('.account-logout__button');await s.goto(url+'/dashboard');await s.waitForURL('**/login');await snap(s,'logout');
 const o=await login('officer');await o.goto(url+'/approvals');await o.click('details.card summary');await o.fill('#title','Science fair');await o.fill('#details','Reserve sound equipment');await snap(o,'plan');await o.click('form[action="/approvals"] button[type=submit]');
 const v=await login('adviser');await v.goto(url+'/approvals');await snap(v,'decision');
 for(const n of [1,2,3]){
 const log=await page();await log.setContent('<pre style="background:#141925;color:#edefff;padding:20px;font-size:16px;white-space:pre-wrap"></pre>');
 const lines=fs.readFileSync('docs/testing/M'+n+'.txt','utf8').split('\n').filter(l=>/FAIL|AssertionError|expected|Tests  |failed/.test(l));
 await log.locator('pre').evaluate((e,text)=>{e.textContent=text;e.style.color='#ff9999'},'Vitest M'+n+' — captured failure log excerpt\n'+lines.join('\n'));
 await log.locator('pre').screenshot({path:'docs/testing/M'+n+'.png'});
 }
 console.log('Browser checks passed');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();await stop();if(conn){await conn.query('DROP DATABASE IF EXISTS '+name);await conn.end()}});
