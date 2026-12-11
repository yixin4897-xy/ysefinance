const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 for(const width of [1440,768,390]){
 const page=await browser.newPage({viewport:{width,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');
 await page.waitForFunction(()=>document.querySelectorAll('#records article').length===5);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
 await page.selectOption('#party','NSW Labor');
 assert.equal(await page.locator('#records article').count(),1);
 await page.selectOption('#category','Housing');
 assert.equal(await page.locator('#records article').count(),0);
 await page.selectOption('#party','');await page.selectOption('#category','');
 await page.selectOption('#status','Announced proposal');
 assert.equal(await page.locator('#records article').count(),4);
 for(const [w,expected] of [['3000000','26,850.00'],['10000000','75,850.00'],['0','0.00'],['12000000','75,850.00'],['100000001','unavailable'],['-1','unavailable'],['','unavailable']]){
 await page.fill('#wages',w);assert((await page.locator('#scenario').innerText()).includes(expected),w);
 }
 assert.deepEqual(errors,[]);
 await page.route('**/epm/policies.json',route=>route.abort());
 await page.reload();await page.waitForFunction(()=>document.querySelector('#count').textContent.includes('unavailable'));
 assert((await page.locator('#scenario').innerText()).includes('unavailable'));
 await page.unroute('**/epm/policies.json');
 await page.goto('http://127.0.0.1:8000/aesm-research.html');
 await page.locator('#economic-policy-monitor a').click();
 await page.waitForURL('**/economic-policy-monitor.html');
 await page.locator('#payroll-tax-research a').click(); await page.waitForURL('**/epm/nsw-payroll-tax-reform.html'); assert((await page.locator('main').innerText()).includes('75,850')); assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)); console.log('PASS viewport '+width);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
