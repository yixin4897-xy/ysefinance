/* R003: simplified single resident individual beneficiary, ordinary income only.
   No other income, offsets, trustee assessment or levies. */
(function(root){
'use strict';
function calculate(income,rate){
 if(!Number.isFinite(income)||income<0||income>2000000||![0,.15,.25,.30,.37,.45].includes(rate))return {valid:false,message:'Scenario unavailable: enter income from $0 to $2 million and select a rate.'};
 const cents=n=>Math.round(n*100)/100;
 const baseline=cents(income*rate),trustee=cents(income*.30),offset=Math.min(baseline,trustee),beneficiary=cents(baseline-offset),total=cents(trustee+beneficiary);
 return {valid:true,baseline,trustee,offset,beneficiary,total,incremental:cents(total-baseline),unusedOffset:cents(trustee-offset)};
}
const api={calculate};if(typeof module==='object'&&module.exports)module.exports=api;else root.EpmTrustModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
