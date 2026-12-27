const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {calculate}=require('./cgt-model.js');
for(const [t,a,before,after,reduction] of [[1999999,8000000,true,true,0],[2000000,8000000,false,true,500000],[9999999,8000000,false,true,500000],[10000000,8000000,false,false,0],[5000000,6000000,true,true,0],[5000000,6000001,false,true,500000],[15000000,1000000,true,true,0]]){const r=calculate(t,a,1000000,.30,true);assert.deepEqual([r.valid,r.before,r.after,r.incrementalReduction,r.taxEquivalent],[true,before,after,reduction,reduction*.30]);}
for(const rate of [.25,.30,.37,.47])assert.equal(calculate(5000000,8000000,1000000,rate,true).taxEquivalent,500000*rate);
assert.equal(calculate(5000000,8000000,1000000,.30,false).valid,false);assert.equal(calculate(NaN,8000000,1000000,.30,true).valid,false);assert.equal(calculate(1,8000000,1000000,.30,true).valid,false);
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 for(const width of [1440,768,390]){
 const page=await browser.newPage({viewport:{width,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');
 await page.waitForFunction(()=>document.querySelectorAll('#records article').length===6);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
 await page.selectOption('#jurisdiction','Federal');assert.equal(await page.locator('#records article').count(),1);await page.selectOption('#status','Enacted — future application');assert.equal(await page.locator('#records article').count(),1);await page.selectOption('#jurisdiction','NSW');assert.equal(await page.locator('#records article').count(),0);await page.selectOption('#jurisdiction','');await page.selectOption('#status','');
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
 await page.locator('#payroll-tax-research a').first().click(); await page.waitForURL('**/epm/nsw-payroll-tax-reform.html'); assert((await page.locator('main').innerText()).includes('75,850')); assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)); await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');await page.locator('#cgt-research a').click();await page.waitForURL('**/epm/federal-small-business-cgt-reform.html');assert((await page.locator('#cgt-result').innerText()).includes('150,000.00'));await page.fill('#turnover','10000000');assert((await page.locator('#cgt-result').innerText()).includes('Additional reduction: $0.00'));await page.fill('#turnover','');assert((await page.locator('#cgt-result').innerText()).includes('unavailable'));await page.fill('#turnover','5000000');await page.uncheck('#conditions');assert((await page.locator('#cgt-result').innerText()).includes('unavailable'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);console.log('PASS viewport '+width);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
