/* R004 illustrative rent paths; no prediction of supply, legal liability or returns. */
(function(root){
'use strict';
function calculate(rent,growth){
 if(!Number.isFinite(rent)||rent<1||rent>10000||!Number.isFinite(growth)||growth<0||growth>0.25)return {valid:false};
 let baseline=rent,capped=rent,baselineTotal=0,cappedTotal=0;
 const years=[];
 for(let year=1;year<=3;year++){
  baseline*=1+growth;
  if(year>1)capped*=1+Math.min(growth,.02);
  baselineTotal+=baseline*52;cappedTotal+=capped*52;
  years.push({year,baseline,capped,saving:(baseline-capped)*52});
 }
 return {valid:true,years,baselineTotal,cappedTotal,saving:baselineTotal-cappedTotal};
}
const api={calculate};if(typeof module==='object'&&module.exports)module.exports=api;else root.EpmRentModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
