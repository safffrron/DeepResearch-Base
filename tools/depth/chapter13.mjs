// node tools/depth/chapter13.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const {jobs}=await load('sharequeue'), {arm}=await load('trimlens');
const {rollout}=await load('rolloutgap'), {cohort,fitSide}=await load('sortcut');
for(let s=0;s<=5;s++){
  near(jobs(1,s,true)-jobs(0,s,true),3.1);
  near(jobs(1,s,false)-jobs(0,s,false),4);
}
near(jobs(1,5,true)-jobs(0,0,true),-1.4);
near(jobs(1,2,true)-jobs(0,3,true),4);
for(const [mode,target,ess] of [['raw',3,3600/(440+400/19)],['trim',2,10],['cap',4,2025/(25+40+400/19)]]){
  const a=arm(1,mode), b=arm(0,mode);
  near(a.estimate-b.estimate,target);near(b.ess,ess);near(a.ess,ess);
  near(arm(1,mode,6).estimate-a.estimate,6*a.leverage);
}
for(let g=0;g<=6;g++){
  near(rollout(g,'early').effect,2-g);near(rollout(g,'never').effect,2);
}
for(let i=10;i<=100;i+=5)for(const sort of [true,false]){
  const fit=(gain,side,key)=>fitSide(cohort(sort,gain),i/100,side,key);
  const gap=(gain,key)=>fit(gain,true,key).a-fit(gain,false,key).a;
  near(gap(2,'after')-gap(0,'after'),2);
  near(gap(2,'pre'),gap(0,'pre'));
  if(!sort||i<=20){
    near(gap(0,'pre'),sort?4:0);
    near(gap(0,'after'),(sort?4:0)-(i/100)**2/2-1/6400);
  }
}
console.log('Causal contrasts, weights, rollout comparisons and cutoff checks passed.');
