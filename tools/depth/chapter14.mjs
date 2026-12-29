// node tools/depth/chapter14.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const {acf,field}=await load('pathmean'),{study,predict}=await load('rootmirror'),{pairs,risks}=await load('samewind');
for(const row of field(309,true))for(let h=1;h<=16;h++)near(acf(row,h),acf(row.map(x=>x+5),h));
for(let n=32;n<=256;n+=32){
  const {xs,trials,scoreMA,scoreAR}=study(724,n);
  const one=predict(xs,.5,1),two=predict(xs,2,.25);
  one.forEach((x,i)=>near(x,two[i]));
  if(n===32){
    assert.equal(trials.filter(x=>Math.abs(x)>.5).length,39);
    assert.equal(scoreMA.toFixed(3),'1.072');assert.equal(scoreAR.toFixed(3),'1.123');
  }
  if(n===128)assert.ok(scoreMA>scoreAR);
}
for(const a of [0,.4]){
  let last=Infinity;
  for(let n=1;n<=256;n*=2){
    const p=pairs(151,n,a,true),q=pairs(151,n,a,false);
    p.forEach(([v,y],i)=>{near(y,q[i][1]);near(v,q[(i+127)%128][0]);});
    const r=risks(n,a,true),t=risks(n,a,false);
    near(r.bias,t.bias);if(a===0)near(r.bias,0);
    assert.ok(r.rms<last&&r.rms<t.rms);last=r.rms;
  }
}
console.log('Stationarity, reciprocal MA forecasts, residuals and common-noise checks passed.');
