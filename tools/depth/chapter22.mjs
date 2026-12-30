// node tools/depth/chapter22.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {fleet,hulls}=await load('tiedboats'), {score,harbour,overlap}=await load('boxorder');
for(let i=0;i<=8;i++)for(const ghost of [true,false])for(const rescue of [true,false]){
  const q=fleet(i,rescue,ghost);assert.deepEqual(hulls.map(Boolean),q.pred.map(Boolean));
  near(q.hits,i===0||i===8?0:i===1||i===2||i===6||i===7?1:2);
  near(q.pooled,(64+8*rescue)/(68+4*rescue+4*ghost));
  near(q.skip,(1+rescue)/(2+ghost));near(q.all,(3+rescue-ghost)/4);
}
assert.deepEqual(fleet(0,false,true).iou,[[.5],[.5]]);
const a=harbour(4,.5,true), b=harbour(4,.75,true);
assert.deepEqual(a.events.map(e=>e.name),['Hit A','Duplicate','Hit B','Hit C','Empty sea']);
near(a.raw,29/48);near(a.env,.625);near(a.sampled,63.5/101);
near(b.raw,.375);near(b.sampled,38.5/101);
near(harbour(4,.5,false).raw,.75);near(overlap(47,51),2/3);
near(score([],1).sampled,0);assert.equal(score([false],0),null);
for(let dx=0;dx<=10;dx++)for(const d of [true,false])for(const t of [.5,.75]){
 const q=harbour(dx,t,d);assert.ok(q.env>=q.raw&&q.raw<=.75);
 assert.ok(q.grid.every((v,i)=>!i||v<=q.grid[i-1]));
}
console.log('Vision passed. Partition invariance, matching, empty masks, three AP definitions and absent labels.');
