// node tools/depth/chapter10.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const {counts}=await load('coinfilter'),{clipped}=await load('lossfloor');
const {slice}=await load('triangleslice'),{sample,cdf,quantile}=await load('gapdraw');
const {trials,score}=await load('studentcone');
const near=(x,y,t=1e-9)=>assert.ok(Math.abs(x-y)<t,x+' vs '+y);
for(let q=5;q<=10;q++){
  near(counts(q,'pool').gap,(q/10-.5)**2);
  for(const k of ['low','high','all'])near(counts(q,k).gap,0);
  near(counts(q,'kept').gap,-1/9);
}
for(let m=0;m<=30;m++){
  const d=m/10;let total=0;
  for(let i=0;i<300;i++)total+=Math.max(0,(i+.5)/100-d)/300;
  near(clipped(d,1).mean,total);near(clipped(d,3).cdf,1);
  near(clipped(d,0).cdf,d/3);
}
for(const fixed of [true,false])for(let j=0;j<=100;j++){
  const h=j/100;let prob=0;
  for(let m=0;m<100;m++){
    const s=slice((m+.5)/100,h,fixed);
    near(s.density*s.len,1);prob+=s.marginal*s.prob/100;
  }
  near(prob,(1-h)**2);
}
for(const fee of [0,1]){
  for(let i=1;i<300;i++){
    const u=i/300,q=quantile(u,fee);
    assert.ok(cdf(q,fee)+1e-13>=u);assert.ok(cdf(q-1e-7,fee)<u);
    if(i<=100)near(q,0);else assert.ok(q>fee);
  }
  const stats=sample(6000,fee);
  assert.equal(stats.zeros,1979);assert.equal(stats.inside,0);near(stats.mean,(1+fee)*2/3,.01);
}
const pairs=trials(5000);
assert.equal(pairs.filter(([z,r])=>score(z,r,false).tail<.05).length,238);
for(const [z,r] of pairs){
  const {t,F,tail}=score(z,r,false);
  near(t,score(2*z,2*r,false).t);near(F,z*z/(r*r/4));
  near(tail,score(-z,r,false).tail);assert.ok(tail>=0&&tail<=1);
  assert.ok(score(z,r,true).F<=5);
}
near(score(3,2,false).tail,.0399419680717);
console.log('Checked conditional tables, clipped means, both slices, inverse ranks, exact zeros, t tails and the invalid denominator.');
