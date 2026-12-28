/* R005 hypothetical private cost scenario, not a policy costing. */
(function(root){
'use strict';
function calculate(hours,rate,fees,setup){
 if(![hours,rate,fees,setup].every(Number.isFinite)||hours<0||hours>160||rate<0||rate>500||fees<0||fees>50000||setup<0||setup>100000)return {valid:false};
 const cents=n=>Math.round(n*100)/100;
 const time=cents(hours*12*rate),recurring=cents(time+fees),firstYear=cents(recurring-setup);
 return {valid:true,time,recurring,firstYear,threeYears:cents(recurring*3-setup)};
}
const api={calculate};if(typeof module==='object'&&module.exports)module.exports=api;else root.EpmRegulationModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
