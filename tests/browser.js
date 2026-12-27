// Optional browser evidence for Windows. Requires Playwright and Microsoft Edge.
const assert = require('node:assert/strict');
module.exports = async function check(port) {
  const browser = await require('playwright').chromium.launch({channel:'msedge',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const origin='http://127.0.0.1:'+port;
    await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    await page.goto(origin+'/login');
    await page.fill('#email','admin@ccs.edu');
    await page.fill('#password','password123');
    await page.click('button[type=submit]');
    await page.waitForURL('**/dashboard');
    await page.getByRole('link',{name:'Operations',exact:true}).click();
    await page.getByText('Confirm exceptions').waitFor();
    for (const width of [1440,390]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished.catch(()=>{}))));
      assert.ok((await page.locator('main').boundingBox()).width > width*.75);
      await page.screenshot({path:'operations-'+width+'.png'});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.emulateMedia({media:'print'});
    assert.ok(await page.locator('#report').isVisible());
    assert.ok(!await page.locator('#recovery').isVisible());
  } finally {await browser.close();}
};
