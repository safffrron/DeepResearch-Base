// node tools/depth/chapter25.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {enumerate}=await load('platedraw'), {bill}=await load('noisecost');
const {critic,penalty}=await load('steepgap'),{inspect}=await load('shelfcheck');
let old=-Infinity;
for(const k of [1,2,4]){
  const t=enumerate(k,.001),u=enumerate(k,.2);
  near(t.evidence,.5);near(t.wrong,.999**k);near(u.bound,Math.log(.5));near(u.wrong,0);
  assert.ok(t.bound>old&&t.bound<Math.log(.5));
  assert.equal(t.bound>Math.log(.405),k===4);old=t.bound;
}
for(const b of [.5,1,2])for(const avg of [true,false]){
  const q=bill(.5,b,avg);
  near(bill(q.threshold,b,avg).gain,0);near(q.gain,6-2*b*(avg?16:1));
}
near(penalty(.5,[.0625,.3125,.6875,.9375]),0);
for(const mid of [.07,.27,.5,.93]){
  near(critic(0,mid).price-critic(1,mid).price,1.5);
  near(critic(mid,mid).slope,7);
  near(penalty(mid,Array.from({length:8000},(_,i)=>(i+.5)/8000)),2.4);
  const x=mid+.02,h=1e-6;
  near((critic(x-h,mid).price-critic(x+h,mid).price)/(2*h),critic(x,mid).slope);
}
for(let n=1;n<=24;n++){
  near(inspect(0,n,1,false).valid,n);near(inspect(1,n,1,false).valid,0);
  near(inspect(0,n,1,true).covered,1);near(inspect(.5,n,1,false).expectation,4*(1-.875**n));
}
near(inspect(.9,12,1,false).expectation,1.048006616693396);
console.log('Generative models passed. Rare route enumeration, observation units, critic derivative and mode coverage.');
