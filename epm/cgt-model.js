/* R002: isolated active asset reduction threshold sensitivity. */
(function(root){
'use strict';
function calculate(turnover,assets,gain,rate,otherConditions){
 const within=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 if(!within(turnover,500000,15000000)||!within(assets,1000000,15000000)||!within(gain,100000,3000000)||![.25,.30,.37,.47].includes(rate))return {valid:false,message:'Scenario unavailable: enter inputs within the illustrated ranges.'};
 if(otherConditions!==true)return {valid:false,message:'Scenario unavailable: other eligibility conditions must be satisfied.'};
 const before=turnover<2000000||assets<=6000000,after=turnover<10000000||assets<=6000000;
 const incrementalReduction=(after&&!before)?gain*.5:0;
 return {valid:true,before,after,incrementalReduction,taxEquivalent:incrementalReduction*rate};
}
const api={calculate};if(typeof module==='object'&&module.exports)module.exports=api;else root.EpmCgtModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
