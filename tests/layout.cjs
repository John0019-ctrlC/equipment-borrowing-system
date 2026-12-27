// Optional Edge check with isolated fixtures. Does not connect to the live database.
const {chromium}=require('playwright');
Object.assign(process.env,{NODE_ENV:'test',DEMO_MODE:'1',IMPORT_LEGACY:'0',SESSION_SECRET:require('crypto').randomBytes(40).toString('hex')});
const db=require('../data/db'),app=require('../app');
const fs=require('node:fs');
require('../data/mysql').promisePool.execute=async()=>[[]];
const dir=process.env.LAYOUT_DIR||'../../layout-check';
fs.mkdirSync(dir,{recursive:true});
async function main(){
 await db.load();require('../data/seed')();
 const student=db.find('users',u=>u.role==='member'),eq=db.all('equipment')[0],news=db.all('announcements')[0];
 const loan=db.insert('borrowings',{code:'BR-0042',equipmentId:eq.id,userId:student.id,status:'pending',quantity:1,dateNeeded:'2027-01-01',returnDate:'2027-01-02',purpose:'Annual department assembly'});
 db.insert('borrowings',{...loan,id:'active',code:'BR-0043',status:'approved',returnDate:'2099-01-02'});
 db.insert('approvals',{title:'Assembly',details:'Reserve projector',amount:0,type:'Activity plan',orgId:student.orgId,status:'pending',submittedBy:student.id});
 const server=app.listen(0,'127.0.0.1');
 let browser;
 try{
 browser=await chromium.launch({channel:'msedge'});
 const origin='http://127.0.0.1:'+server.address().port;
 const pages={guest:['/','/login','/signup','/recover','/help','/terms','/missing','/google/complete'],member:['/dashboard','/announcements','/announcements/'+news.id,'/equipment','/equipment?category=Audio%20%26%20Visual','/borrowing/mine','/borrowing/mine/'+loan.id,'/borrowing/new/'+eq.id,'/notifications'],admin:['/dashboard','/announcements','/announcements/'+news.id+'/edit','/members','/borrowing/requests','/borrowing/requests/'+loan.id,'/equipment','/operations','/borrowing/records'],officer:['/dashboard','/approvals','/members','/announcements'],adviser:['/dashboard','/approvals']};
 const reports=[];
 await Promise.all(Object.entries(pages).map(async([role,urls])=>{
 const p=await browser.newPage({baseURL:origin});p.setDefaultTimeout(4500);
 await p.route('**/*',async route=>{
 const url=route.request().url();
 if(!url.startsWith(origin)) return route.abort();
 if(url.endsWith('/google/complete'))return route.fulfill({contentType:'text/html',body:await require('ejs').renderFile('Views/google-profile.ejs',{orgs:db.all('orgs'),profile:{email:'member@example.test'},form:{},error:null,csrf:'fixture'})});
 return route.continue()});
 if(role!=='guest'){
 await p.goto('/login');await p.fill('#email',role+'@ccs.edu');await p.fill('#password','password123');await p.press('#password','Enter');await p.waitForURL('**/dashboard')}
 for(const [i,url] of urls.entries()){
 const res=await p.goto(url);
 if(res.status()!==(url==='/missing'?404:200)||!p.url().endsWith(url))throw Error(role+' '+url+' '+res.status());
 const check=async suffix=>{
 for(const width of [1440,820,390,360]){
 await p.setViewportSize({width,height:900});
 await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
 const name=role+i+suffix+'-'+width;
 const result=await p.evaluate(()=>{
 const visible=e=>e.getBoundingClientRect().width>0;
 const controls=[...document.querySelectorAll('button:not(.notification-toggle),.btn,.nav-label,.page h1,h2,select,.tab')].filter(visible);
 return {overflow:document.documentElement.scrollWidth-innerWidth,cut:controls.filter(e=>e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3).map(e=>e.className+':'+e.textContent.trim().slice(0,22)),hidden:controls.filter(e=>e.hidden).length}
 });
 reports.push({name,url,...result});
 if([1440,390].includes(width)&&process.env.CAPTURE)await p.screenshot({path:dir+'/'+name+'.png'});
 }};
 await check('');
 if(url==='/members'){
 const edit=p.locator('[data-edit-member]').first(),cancel=p.locator('[data-cancel-member]').first();
 if(await cancel.isVisible())throw Error('Cancel visible initially');
 await edit.click();await cancel.click();await edit.waitFor();
 }
 const toggle=await p.locator('details.card summary,#open-add,[data-create-announcement],[data-view-request],[data-borrow-item]').first();
 if(await toggle.count()){await toggle.click();await check('-open')}
 }
 await p.close();
 }));
 fs.writeFileSync(dir+'/results.json',JSON.stringify(reports,null,2));
 console.log(reports.length,'views',reports.filter(x=>x.overflow||x.cut.length||x.hidden).length,'flags');
 if(reports.some(x=>x.overflow||x.cut.length||x.hidden))process.exitCode=1;
 }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
