// node tools/depth/chapter28.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
import {build} from '../agents/notice.mjs';
function archive(seed) {
  const {docs,queries,centres,lists}=build(seed);
  return queries.map((q,i)=>{
    const dot=v=>v.reduce((s,x,j)=>s+x*q[j],0),scores=docs.map(dot);
    const cells=centres.map((_,k)=>k).sort((a,b)=>dot(centres[b])-dot(centres[a])||a-b);
    const rank=(a,b)=>scores[b]-scores[a]||a-b, id=2*i+1;
    const ids=cells.slice(0,4).flatMap(j=>lists[j]).sort(rank).slice(0,4);
    // 1..4 denote an existing slot. 5..8 encode the slot after forced inclusion.
    return ids.includes(id)?ids.indexOf(id)+1:5+[...ids.slice(0,3),id].sort(rank).indexOf(id);
  }).join('');
}
const {archive0,matrix}=await load('goldcross'), {fuse}=await load('idfusion');
const {paired}=await load('sourceband'),{sample,judge,review}=await load('swapjury');
assert.equal(archive(0),archive0);
assert.deepEqual(fuse(4,1).found,[false,false,true]);
assert.deepEqual(fuse(1,1).found,[false,false,false]);
assert.deepEqual(fuse(1,2).found,[true,true,false]);
for(let b=1;b<=3;b++){
  const q=matrix(b),[base,order,inject,both]=q.total;
  near(both,512);near(q.both,both-order-inject+base);near(order,372);
  assert.deepEqual(q.losses,[0,0,0,0]);
  if(b===2){near(q.both,78);near(base,313);near(inject,375);}
}
for(const [mode,d,n] of [['all',10,48],['exact',7,45],['source',-2,36]]){
  const a=paired(mode,'groups'),b=paired(mode,'rows');
  near(a.delta,d/n);near(b.delta,a.delta);near(b.units,n);
  assert.ok(a.hi-a.lo>b.hi-b.lo);
}
near(paired('source','groups').lo,-.5);
assert.deepEqual(review(sample),{n:8,stable:2,agree:2,match:9});
assert.equal(judge(0,'A'),'A');assert.equal(judge(0,'B'),'T');
assert.equal(review([]).n,0);
console.log('Retrieval passed. Fusion, all 512 paired shortlist interventions, family bootstrap and order-sensitive judge.');
