// node tools/depth/chapter36.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {calculation}=await load('samerun');
const {rpc}=await load('lostreply');
const {history}=await load('claimrace');
const {replay}=await load('twodrifts');
for(const b of [true,false]){
  const truth=b?4:2;
  assert.equal(calculation(false,b,false).value,b?5:1);
  assert.equal(calculation(false,b,true).value,truth);
  assert.equal(calculation(true,b,false).value,truth);
}
for(let t=80;t<=180;t++)for(const applied of [false,true])for(const policy of ['same','new','stop']){
  const {known,debits,balance}=rpc(t,applied,policy);
  assert.equal(known,t>=130&&policy!=='stop');
  if(!known)assert.equal(debits,Number(applied));
  else assert.equal(debits,1+Number(applied&&policy==='new'));
  assert.equal(balance,100-30*debits);
}
for(const level of ['weak','serial','key'])for(const rollback of [false,true]){
  const h=history(level,rollback);
  assert.equal(h[2].n,0);assert.equal(h[3].n,rollback?0:1);
  assert.equal(h.at(-1).n,1+Number(!rollback&&level==='weak'));
}
for(const name of ['bug','new','shift']){
  const {rows,pos,mismatch,bad,old}=replay(name);
  assert.deepEqual(rows.map(r=>r.live),replay('bug').rows.map(r=>r.live));
  assert.equal(pos,8);assert.equal(mismatch,name==='bug'?4:0);
  assert.equal(bad,name==='new'?0:4);assert.equal(old,name==='shift'?4:0);
}
console.log('Systems passed. Rounded reductions, deadline cases, award schedules and three identical live distributions.');
