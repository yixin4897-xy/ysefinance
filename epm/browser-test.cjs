const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {calculate}=require('./cgt-model.js');
const trust=require('./trust-model.js');
const regulation=require('./regulation-model.js');assert.deepEqual(regulation.calculate(10,60,0,1000),{valid:true,time:7200,recurring:7200,firstYear:6200,threeYears:20600});assert.equal(regulation.calculate(0,0,0,100).firstYear,-100);assert.equal(regulation.calculate(0,0,0,0).threeYears,0);assert.equal(regulation.calculate(-1,60,0,0).valid,false);assert.equal(regulation.calculate(NaN,60,0,0).valid,false);assert.equal(regulation.calculate(161,60,0,0).valid,false);
const rent=require('./rent-model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
const r=rent.calculate(650,.05);assert.equal(r.valid,true);near(r.years[0].baseline,682.5);near(r.years[0].capped,650);near(r.years[1].capped,663);near(r.years[2].capped,676.26);near(r.saving, (682.5+716.625+752.45625-650-663-676.26)*52);
assert.equal(rent.calculate(650,0).saving,0);near(rent.calculate(650,.01).years[2].capped,663.065);assert.equal(rent.calculate(0,.05).valid,false);assert.equal(rent.calculate(10001,.05).valid,false);assert.equal(rent.calculate(650,.26).valid,false);assert.equal(rent.calculate(NaN,.05).valid,false);assert.equal(rent.calculate(650,-.01).valid,false);

for(const [rate,baseline,trustee,beneficiary,total,incremental,unused] of [[0,0,30000,0,30000,30000,30000],[.15,15000,30000,0,30000,15000,15000],[.25,25000,30000,0,30000,5000,5000],[.30,30000,30000,0,30000,0,0],[.37,37000,30000,7000,37000,0,0],[.45,45000,30000,15000,45000,0,0]]){const r=trust.calculate(100000,rate);assert.deepEqual([r.baseline,r.trustee,r.beneficiary,r.total,r.incremental,r.unusedOffset],[baseline,trustee,beneficiary,total,incremental,unused]);}
assert.equal(trust.calculate(0,.30).total,0);assert.equal(trust.calculate(2000000,.30).total,600000);assert.equal(trust.calculate(-1,.30).valid,false);assert.equal(trust.calculate(NaN,.30).valid,false);assert.equal(trust.calculate(2000001,.30).valid,false);assert.equal(trust.calculate(100000,.99).valid,false);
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
 await page.waitForFunction(()=>document.querySelectorAll('#records article').length===8);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
 await page.selectOption('#jurisdiction','Federal');assert.equal(await page.locator('#records article').count(),2);await page.selectOption('#status','Enacted — future application');assert.equal(await page.locator('#records article').count(),2);await page.selectOption('#jurisdiction','NSW');assert.equal(await page.locator('#records article').count(),0);await page.selectOption('#jurisdiction','');await page.selectOption('#status','');
 await page.selectOption('#party','NSW Labor');
 assert.equal(await page.locator('#records article').count(),2);
 await page.selectOption('#category','Housing');
 assert.equal(await page.locator('#records article').count(),0);
 await page.selectOption('#party','');await page.selectOption('#category','');
 await page.selectOption('#status','Announced proposal');
 assert.equal(await page.locator('#records article').count(),5);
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
 await page.locator('#payroll-tax-research a').first().click(); await page.waitForURL('**/epm/nsw-payroll-tax-reform.html'); assert((await page.locator('main').innerText()).includes('75,850')); assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)); await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');await page.locator('#cgt-research a').click();await page.waitForURL('**/epm/federal-small-business-cgt-reform.html');assert((await page.locator('#cgt-result').innerText()).includes('150,000.00'));await page.fill('#turnover','10000000');assert((await page.locator('#cgt-result').innerText()).includes('Additional reduction: $0.00'));await page.fill('#turnover','');assert((await page.locator('#cgt-result').innerText()).includes('unavailable'));await page.fill('#turnover','5000000');await page.uncheck('#conditions');assert((await page.locator('#cgt-result').innerText()).includes('unavailable'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');await page.locator('#trust-research a').click();await page.waitForURL('**/epm/federal-family-trust-tax-reform.html');assert((await page.locator('#trust-result').innerText()).includes('Increase: $15,000.00'));await page.selectOption('#rate','0.37');assert((await page.locator('#trust-result').innerText()).includes('Beneficiary after offset: $7,000.00'));assert((await page.locator('#trust-result').innerText()).includes('Increase: $0.00'));await page.fill('#income','0');assert((await page.locator('#trust-result').innerText()).includes('Combined: $0.00'));await page.fill('#income','');assert((await page.locator('#trust-result').innerText()).includes('unavailable'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');await page.locator('#rent-research a').click();await page.waitForURL('**/epm/nsw-rent-controls-housing-supply.html');assert((await page.locator('#rent-result').innerText()).includes('676.26'));await page.fill('#growth','0');assert((await page.locator('#rent-result').innerText()).includes('Three-year gross difference: $0.00'));await page.fill('#rent','');assert((await page.locator('#rent-result').innerText()).includes('unavailable'));await page.fill('#rent','650');await page.fill('#growth','5');assert((await page.locator('#rent-result').innerText()).includes('676.26'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);await page.goto('http://127.0.0.1:8000/economic-policy-monitor.html');await page.locator('#regulation-research a').click();await page.waitForURL('**/epm/nsw-business-regulation-compliance-costs.html');assert((await page.locator('#regulation-result').innerText()).includes('First year net benefit: $6,200.00'));await page.fill('#hours','0');assert((await page.locator('#regulation-result').innerText()).includes('-$1,000.00'));await page.fill('#hours','');assert((await page.locator('#regulation-result').innerText()).includes('unavailable'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);console.log('PASS viewport '+width);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
