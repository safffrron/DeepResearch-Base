// node tools/depth/chapter16.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const {observed,spread,run,weights,forecast}=await load('checkgroups'),{pooling}=await load('poolpull');
const {smooth,rolls,emit}=await load('dieledger'),{observe}=await load('hiddencar');
const {ancestry}=await load('familytree'),{estimate}=await load('blindmass');
const {chains}=await load('valleycheck'),{conditional}=await load('kernelreach');
near(spread(observed),7.5);near(weights()[0],weights()[2]);
for(const group of [false,true]){
  let total=0;
  for(let k=0;k<=10;k++)total+=forecast(k,group);
  near(total,1);
  assert.equal(forecast(9,group).toFixed(4),group?'0.0911':'0.0131');
  for(const [i,k] of ['prior','same','new'].entries()){
    const count=run(group,k).filter(a=>spread(a)>=7.5).length;
    assert.equal(count,(group?[900,1106,1235]:[0,1,1])[i]);
  }
}
near(pooling(1,1,.5,2).mu,2/3);near(pooling(1000,1000,.5,2).mu,1001/1002);
// Sum over every hidden path for eight observations, independently of the recursion.
const short=rolls.slice(0,8),joint=Array(8).fill(0);let evidence=0;
const A=[[.95,.05],[.1,.9]];
for(let k=0;k<256;k++){
  const z=short.map((_,i)=>(k>>i)&1);
  const p=z.reduce((s,j,t)=>s*(t?A[z[t-1]][j]:[2/3,1/3][j])*emit(short[t])[j],1);
  evidence+=p;z.forEach((j,t)=>{joint[t]+=j*p;});
}
const rows=smooth(short);
near(rows.at(-1).log,Math.log(evidence));rows.forEach((r,i)=>near(r.posterior,joint[i]/evidence));
const long=smooth(Array(80).fill(rolls).flat());
long.forEach(r=>near(r.sum,1));near(long.at(-1).log,-1990.57011814783);
assert.equal(long.findIndex(r=>r.raw===0)+1,450);
for(const r of [.8,1.15])for(const b of [0,.01,1]){
  const a=observe(r,b,1),q=observe(r,b,-2);
  for(let t=1;t<9;t++)near(a[t][0]-q[t][0],3*t*b*r**(t-1));
}
for(const [k,n] of [['flat',2],['focus',1],['skip',16]]){
  const {parents,roots}=ancestry(400,k);assert.equal(new Set(roots[8]).size,n);
  for(let t=1;t<=10;t++)parents[t].forEach((i,j)=>near(roots[t-1][i],roots[t][j]));
}
near(estimate(100,0,.001).ess,100);near(estimate(100,1,.001).ordinary,2);
for(let k=0;k<=100;k++){near(estimate(100,k,.2).p,k/100);near(estimate(100,k,.2).ess,100);}
const a=chains(2806,200,'left'),b=chains(2806,200,'split');
assert.equal(a.rh.toFixed(4),'0.9993');near(a.tail,0);near(b.tail,.5);assert.ok(b.rh>7.9);
for(const ell of [.2,1,4])for(const noise of [0,.1,1,2]){
  const p=conditional(0,ell,noise);
  near(p.m,2/(1+noise));near(p.latent,noise/(1+noise));
  for(let x=0;x<=4;x+=.25){
    const v=conditional(x,ell,noise);near(v.reading-v.latent,noise);assert.ok(v.latent>=p.latent);
  }
}
console.log('Bayesian inference checks passed, including exact hidden-state enumeration and predictive counts.');
