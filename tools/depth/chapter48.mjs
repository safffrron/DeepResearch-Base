// node tools/depth/chapter48.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {census}=await load('boardcount'),{rings}=await load('sumcycle'),{sums}=await load('partialsums');
for(const [n,total,full] of [[3,84,14],[4,1820,130]]){
 const list=census(n);assert.equal(list.length,total);assert.equal(list.filter(x=>x.full).length,full);
 for(const {a,round} of list){
  // Independent serial updates with Manhattan-distance adjacency.
  const live=new Set(a);
  for(;;){
   const count=live.size;
   for(let k=n*n-1;k>=0;k--)if([...live].filter(j=>Math.abs(j%n-k%n)+Math.abs(Math.floor(j/n)-Math.floor(k/n))===1).length>=2)live.add(k);
   if(count===live.size)break;
  }
  round.forEach((v,i)=>assert.equal(v>=0,live.has(i)));
 }
}
for(let p=2;p<=15;p++)for(let q=2;q<=15;q++){
 const r=rings(p,q),N=p+q-r.length-1;
 assert.equal(new Set(r.flat()).size,p+q);
 const S=sums(p,q,N);assert.equal(sums(p,q,N+1),null);
 for(let i=0;i<=N;i++){
   if(i>=p)assert.equal(S[i]-S[i-p],-1);
   if(i>=q)assert.equal(S[i]-S[i-q],1);
 }
}
console.log('Both board censuses agree with serial closure on every subset. Checked 196 pairs of lengths.');
