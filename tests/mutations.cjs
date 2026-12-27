const fs=require('fs'),cp=require('child_process'),path=require('path');
const temp=fs.mkdtempSync('.lab-copy-');
const changes=[['services/request-validation.js','>= 5','>= 3'],['services/request-validation.js','record.userId === id','true'],['routes/control.js',"router.get('/operations', admin,", "router.get('/operations', (req,res,next)=>next(),"]];
try {
 for(const f of ['app.js','services','routes','data','middleware','Views','tests','config','db','vitest.config.mjs']) fs.cpSync(f,path.join(temp,f),{recursive:true,filter:x=>!x.endsWith('store.json')});
 fs.mkdirSync(temp+'/docs/evidence',{recursive:true});
 for(const [i,[file,old,value]] of changes.entries()){
  const target=temp+'/'+file,s=fs.readFileSync(target,'utf8');
  fs.writeFileSync(target,s.replace(old,value));
  const out=cp.spawnSync(process.execPath,['../node_modules/vitest/vitest.mjs','run','--reporter=verbose'],{cwd:temp,encoding:'utf8'});
  fs.writeFileSync('docs/testing/M'+(i+1)+'.txt',out.stdout+out.stderr);
  fs.writeFileSync(target,s);console.log(i,out.status,(out.stdout+out.stderr).match(/.*FAIL.*TC-.*/g));
 }
}finally{fs.rmSync(temp,{recursive:true,force:true})}
