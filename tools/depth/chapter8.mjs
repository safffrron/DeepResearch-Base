// node tools/depth/chapter8.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {restart}=await load('restartpath');
const {counts,clock,pcg}=await load('clocksolve');
const {run,diag}=await load('ghostpair');
const near=(x,y,t=1e-9)=>assert.ok(Math.abs(x-y)<t,x+' differs from '+y);
for(let m=50;m<=180;m++)for(const drop of [false,true]){
  const c=m/100;
  for(const t of [0,.5,1]){
    const {r1,r2,trueR,predicted}=restart(c,t,drop,false);
    near(trueR[0],predicted[0]);near(trueR[1],predicted[1]);
    near(r2[0]*(r1[0]+c*r1[1])+r2[1]*r1[1],0);
  }
}
near(Math.hypot(...restart(1,1,true,false).trueR),.5);
near(Math.hypot(...restart(1.04,1,false,true).trueR),.04);
assert.deepEqual(counts,[42,9]);assert.equal(clock(1,60,.5).first,3);
for(let x=0;x<=20;x++){
  const {first}=clock(1,60,x/4);
  const cost=j=>{const p=clock(j,60,x/4);return p.plain-p.scaled};
  if(first){assert.ok(cost(first)>0);assert.ok(cost(first-1)<=0)}else assert.ok(cost(1e6)<=0);
}
for(const d of [null,Array.from({length:24},(_,i)=>(10**(2*i/23))**2)]){
  const r=pcg(d);
  assert.ok(r.at(-1)<1e-6&&r.at(-2)>=1e-6);
}
assert.equal(diag.filter(x=>x===12).length,1);
for(let k=4;k<=28;k++){
  const a=run(k,true);
  assert.equal(a.copies,1);assert.ok(a.drift<1e-6);
  assert.ok(a.values.at(-2)<=2.00001);
}
assert.equal(run(12,false).copies,2);assert.equal(run(28,false).copies,5);
assert.ok(run(12,false).drift>.9);
console.log('Verified restarted residuals and storage errors, equal stopping criteria, timing crossovers and Lanczos ghosts.');
