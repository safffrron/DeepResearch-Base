// node tools/depth/chapter34.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {lifetime}=await load('halfmade');
const {schedule}=await load('waitagain');
const traces=['!F catch','+F !B -F catch','+F +B !L -B -F catch','+F +B +L !J -L -B -F catch','+F +B +L +J -J -L -B -F'];
['F','B','L','J','ok'].forEach((key,j)=>assert.equal(lifetime(key).join(' '),traces[j]));
for(const mode of ['race','spur','early','close'])for(const guarded of [false,true]){
  const rows=schedule(mode,guarded),end=rows.at(-1);
  for(const state of rows){
    assert.ok(state.jobs===0||state.jobs===1);
    if(state.a==='Asleep')assert.notEqual(state.lock,'A');
  }
  assert.equal(end.jobs,0);
  if(mode==='close')assert.equal(end.a,'Exits');
  else if(mode==='early')assert.equal(end.a,'Took job');
  else assert.equal(end.a,guarded?'Asleep':'Invalid');
  if(mode==='race')assert.equal(end.b,'Took job');
}
console.log('C++ passed. Five lifetimes and eight queue schedules checked.');
