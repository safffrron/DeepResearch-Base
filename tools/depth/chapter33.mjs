// node tools/depth/chapter33.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {mergeLogs,hashes}=await load('sketchjoin');
const {bytes}=await load('prefixroom');
const {passes}=await load('strongrooms');
const {items,cut,recover}=await load('seamtrace');
for(const twice of [false,true]){
  const {a,b,merged,raw}=mergeLogs(twice);
  assert.deepEqual(merged,raw);
  for(const [s,t] of hashes)for(const i of [s,t+3])assert.equal(!!merged[i],!!(a[i]||b[i]));
  if(!twice)assert.deepEqual(merged,[5,1,2,4,3,1]);
}
for(let p=0;p<=64;p++)for(let n=2;n<=26;n++){
  const {sparse,sorted}=bytes(n,p);
  assert.equal(sparse<sorted,(n-13)*p>8*n+4);
}
for(const link of ['one','back','none']){
  const {groups,edges,close}=passes(link);
  const reach=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>i===j));
  for(const [i,j] of edges)reach[i][j]=true;
  for(let k=0;k<6;k++)for(let i=0;i<6;i++)for(let j=0;j<6;j++)reach[i][j]||=reach[i][k]&&reach[k][j];
  const id=i=>groups.findIndex(a=>a.includes(i));
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)assert.equal(id(i)===id(j),reach[i][j]&&reach[j][i]);
  for(const [i,j] of edges)assert.ok(id(i)<=id(j));
  if(link==='one')assert.deepEqual(close,[2,5,4,3,1,0]);
}
for(let c=0;c<=50;c++){
  const sum=(a,d)=>a.reduce((s,i)=>s+items[i][d],0);
  const picked=recover(0,7,c);
  assert.equal(new Set(picked).size,picked.length);
  assert.ok(sum(picked,0)<=c);
  let opt=0;
  for(let mask=0;mask<128;mask++){
    const a=items.map((_,i)=>i).filter(i=>mask&(1<<i));
    if(sum(a,0)<=c)opt=Math.max(opt,sum(a,1));
  }
  assert.equal(cut(0,7,c).maximum,opt);assert.equal(sum(picked,1),opt);
}
assert.deepEqual(recover(0,7,33),[0,1,3,4]);
console.log('Algorithms passed. Merge, memory break-even, reachability and all 128 subsets for 51 capacities.');
