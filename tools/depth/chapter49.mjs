// node tools/depth/chapter49.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {paired,width90,score}=await load('sharedclock');
near(width90(0),.23263813101);near(width90(.8),.31211680506);near(width90(1),.329);
for(const rho of [0,.8,1]){
 const a=paired('independent verification',rho,60000);
 const cov=a.reduce((s,[x,y])=>s+x*y,0)/a.length;
 assert.ok(Math.abs(cov-.04*rho)<.001);
 assert.ok(Math.abs(score(a,width90(rho))/a.length-.9)<.009);
 if(rho===1)assert.ok(a.every(([x,y])=>x===y));
 if(rho===.8)assert.ok(Math.abs(score(a,width90(0))/a.length-.78)<.009);
}
console.log('Checked covariance, calibrated widths and undercoverage on 180,000 seeded paired jobs.');
