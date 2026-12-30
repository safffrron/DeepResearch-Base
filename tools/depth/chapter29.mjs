// node tools/depth/chapter29.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {tape,ledger}=await load('pressbook'),{run}=await load('switchtime');
const {interval}=await load('missbonus'),{deal}=await load('waitpress');
const a=ledger(tape(12,1),Array.from({length:12},(_,j)=>+(j>=6)));
near(a.chosen,9.6);near(a.earned,10);near(a.paired,-3);
for(const w of [400,40]){
 let total=0,time=0;
 for(let i=1;i<=500;i++){
  const r=run(tape(400,i),w),q=r.history.at(-1);
  near(q.dyn-q.fixed,120);assert.ok(r.wait!==null);time+=r.wait;total+=q.dyn;
 }
 near(total/500,w===400?20.9904:49.3488);near(time/500,w===400?28.444:23.236);
}
assert.ok(interval(0,256,false).lower>.5);
for(const x of [-1,0,1])near(interval(x,256,true).bonus,2/16);
for(let d=1;d<=12;d++){
 const q=deal(d,.9),a=deal(d,q.threshold);near(a.old,a.new);
}
console.log('Bandits and MDPs passed. Potential rewards, paired change points, misspecification and infinite streams.');
