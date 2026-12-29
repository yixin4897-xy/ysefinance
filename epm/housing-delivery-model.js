(function(root){
'use strict';
function calculate(capital,rate,days){
 if(![capital,rate,days].every(Number.isFinite)||capital<0||capital>10000000||rate<0||rate>0.30||days<0||days>365)return {valid:false};
 return {valid:true,saving:Math.round(capital*rate*days/365*100)/100};
}
const api={calculate};
if(typeof module==='object'&&module.exports)module.exports=api;else root.HousingDelivery=api;
})(typeof globalThis!=='undefined'?globalThis:this);
