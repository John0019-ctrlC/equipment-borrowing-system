// Read-only, anonymous checks for a deployment the team controls.
const assert = require('node:assert/strict');

async function smoke(base) {
  const url = new URL(base);
  const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  assert(url.protocol === 'https:' || (local && url.protocol === 'http:'), 'Use HTTPS or local HTTP');
  assert(!url.username && !url.password && url.href === url.origin + '/', 'Provide a bare origin only');
  console.log(new Date().toISOString(), local ? 'LOCAL REHEARSAL' : 'HTTPS CHECK', url.origin);
  for (const [path, expected] of [['/health',200],['/borrowing/mine',302],['/login',200],['/signup',200]]) {
    const res = await fetch(new URL(path,url), {redirect:'manual',signal:AbortSignal.timeout(20000)});
    assert.equal(res.status,expected,path);
    if (path === '/health') assert.equal((await res.json()).status,'ok');
    else if (expected === 302) {
      const location = res.headers.get('location');
      assert(location && new URL(location,url).href === url.origin+'/login','Expected same-site login');
    } else {
      assert.match(res.headers.get('content-type') || '',/text\/html/);
      assert((await res.text()).includes('action="'+path+'"'),'Expected account form on '+path);
    }
    console.log('PASS GET',path,res.status,expected===302?'to /login':'');
  }
}

smoke(process.argv[2]).catch(err=>{
  console.error('Check failed:',err.message);
  process.exitCode=1;
});
