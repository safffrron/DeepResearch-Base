// node tools/depth/chapter18.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {study}=await load('foldkin'),{ledger}=await load('rareledger'),{wilson}=await load('binproof');
const {errors,law}=await load('targetrace'),{timeline}=await load('asofclock'),{world}=await load('sameinputs');
for(const [k,drop,d,lo,hi] of [['row',false,20.42,13.75,28.33],['pair',false,6.25,-2.92,15.83],['source',false,2.50,-5.42,11.67],['source',true,-2.5,-8.5,3.5]]){
  const a=study(k,drop);near(a.data.flatMap(v=>v.fold).filter(Boolean).length,24);
  near(a.estimate,a.bySeed.reduce((s,e)=>s+e)/5);
  if(k!=='row')for(const {fold} of a.data)fold.forEach((u,i)=>near(u,fold[i^1]));
  if(k==='source')assert.ok(a.data.every(row=>!row.leak));
  assert.deepEqual([a.estimate,a.sims[24],a.sims[974]].map(x=>+x.toFixed(2)),[d,lo,hi]);
}
for(let n=1;n<=25;n++){
  const a=ledger(n,false);near(a.macro,90/190);near(a.micro,180*n/(190*n+10));
  near(a.weighted,90*n/(90*n+10)*180/190);
}
for(const n of [5,50,500])for(let k=0;k<=n;k++){
  const [l,r]=wilson(k,n);for(const v of [l,r])near(n*(k/n-v)**2,1.96**2*v*(1-v));
}
for(const [mode,a,b] of [['early',1204,1568],['all',2380,1575]])assert.deepEqual(errors.map(v=>Math.round(law(v,mode).need(.1))),[a,b]);
for(let T=11;T<=23;T++)for(let h=1;h<=6;h++)for(let d=0;d<=4;d++){
  const s=timeline(T,h,d);near(s.filter(q=>q.status==='usable').length,11-h-d);
  near(s.filter(q=>q.status==='late').length,d);near(s.filter(q=>q.status==='overlap').length,h-1);
}
for(const [k,v] of [['same',16],['erase',10],['reverse',4]]){
  const a=world(k);near(a.filter(q=>q.correct).length,v);near(a.filter(q=>q.y).length,10);near(a.filter(q=>q.x).length,10);
}
console.log('Evaluation passed: fold integrity, paired intervals, metrics, score inversions, learning curves, timestamps and observational equivalence.');
