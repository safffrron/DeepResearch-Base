// node tools/depth/chapter23.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {readout}=await load('poolroute'), {forward,enumerate}=await load('letterpaths');
const {batch,cached}=await load('phasecache'), {cost,sweep,scores,values}=await load('tilememory');
for(const n of [4,6])for(const pad of [0,3]){
 const a=readout([2,-1],n,0,false,pad);
 near(a.avg,.5);near(a.special,a.avg);near(a.naive,(1+(n-2)*pad)/n);
 near(readout([2,-1],n,1,true,pad).special,0);
}
for(const word of ['aa','ab','aba','bb','aab',''])for(let t=1;t<=6;t++){
 const {good,total}=enumerate(word,t), {logp}=forward(word,t);
 near(Math.exp(logp),total);assert.equal(logp===-Infinity,!good.length);
}
near(forward('aa',4).logp,Math.log(.2268));near(enumerate('aa',4).good.length,5);
assert.ok(Number.isFinite(forward('aa',1500).logp));
for(const type of ['rope','abs'])for(let k=0;k<=2;k++){
 const a=batch(0,0,type),b=batch(2,k,type),c=cached(k,type,'ok');
 for(let i=0;i<3;i++){
   near(b[i].logit,c[i].logit);
   if(!k||type==='rope')near(a[i].logit,b[i].logit);
 }
 if(type==='abs'&&k===2)near(b[0].logit,.1);
 if(type==='rope')for(const mode of ['query','key','both']){
   const e=cached(k,type,mode);
   near(e[1].logit,c[1].logit);assert.ok(Math.abs(e[2].logit-c[2].logit)>.05);
   if(mode==='both')near(e[2].scores[2],c[2].scores[2]);
 }
}
for(const [i,a] of sweep().entries()){
 const u=scores.slice(0,i+1).map(Math.exp);
 near(a.y,u.reduce((s,p,j)=>s+p*values[j],0)/u.reduce((s,p)=>s+p,0));
 near(a.y,sweep(scores.map(v=>v+1000))[i].y);
}
near(sweep(scores.slice().reverse(),values.slice().reverse()).at(-1).y,sweep().at(-1).y);
near(cost(4096,'full').scores,512*2**20);near(cost(4096,'stream').mult,17184063488);
near(cost(4096,'step').cache,16*2**20);near(cost(4096,'step').mult,8388608);
console.log('Sequences passed. Padding, CTC paths and underflow, rotation and cache offsets, online softmax and cost.');
