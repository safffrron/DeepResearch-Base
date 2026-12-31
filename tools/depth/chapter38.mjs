// node tools/depth/chapter38.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {capacity}=await load('shardmap');
const {path}=await load('slackpath');
const {backend}=await load('graphguard');
const {critical}=await load('rankdelay');
const {liveSet}=await load('gatherpeak');
const {pipeline}=await load('stagerack');
const {restart}=await load('resumedeal');
assert.deepEqual(capacity(4,2),{resident:32,peak:40,traffic:40});
assert.deepEqual(capacity(8,3),{resident:16,peak:26,traffic:42});
assert.equal(path(90,100).end,110);assert.equal(path(90,80).end,100);
assert.deepEqual(backend(false).map(r=>r.total),[1,1,2,2]);assert.deepEqual(backend(true).map(r=>r.total),[2,2,4,4]);
for(const group of [8,4])for(let d=0;d<=60;d++){
  const p=critical(d,group);
  assert.equal(p.finish,group===8?158+Math.max(0,d-2):150+d);
  p.epochs.forEach(({start},j)=>assert.ok(p.ranks.every(row=>row[j]<=start)));
}
for(let a=0;a<=3;a++)for(let slot=0;slot<8;slot++)assert.equal(liveSet(a,slot).length,Math.min(1+a,8-slot));
for(let slow=2;slow<=5;slow++)for(const mode of ['drain','alt']){
  const p=pipeline(mode,slow);
  assert.equal(p.time,8*slow+4);
  assert.deepEqual(p.peak,mode==='drain'?[4,4]:[2,1]);
  for(const lane of p.lanes)lane.slice(1).forEach((r,i)=>assert.ok(r.start>=lane[i].end));
  for(let i=0;i<4;i++){
    const chain=[0,1,1,0].map((j,k)=>p.lanes[j].find(e=>e.item===(k<2?'F':'B')+i));
    chain.slice(1).forEach((r,k)=>assert.ok(r.start>=chain[k].end));
  }
}
for(const workers of [2,3,4]){
  const r=restart(workers,false,true);
  assert.ok(r.every((s,i)=>s.id===i+12&&s.same));
  assert.equal(restart(workers,true,false).filter(s=>s.id<12).length,12-3*workers);
}
console.log('Training at scale passed. Memory, guards, readiness, stage dependencies, recovery and budgets.');
