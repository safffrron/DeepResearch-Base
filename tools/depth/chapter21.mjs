// node tools/depth/chapter21.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {estimate}=await load('signwalk'), {certificate}=await load('priorlock');
const {experiment,eta}=await load('tangentpair'), {POINTS}=await load('lazy');
for(const mode of ['line','fan']){
  const r=estimate(mode,256,1);
  near(r.exact,mode==='line'?70/256:.3183967852727862);
  near(r.walks.reduce((a,w)=>a+w.v**2,0)/256,1/8);
  const z=r.averages.map((a,i)=>(i+1)*a-i*(r.averages[i-1]??0));
  near(r.se**2,z.reduce((a,x)=>a+(x-r.averages.at(-1))**2,0)/(255*256));
  near(r.averages.at(-1),estimate(mode,4096,1).averages[255]);
}
assert.ok(certificate('leak',1,1).total<.17);
near(certificate('fixed',1,1).empirical,32/60);
near(certificate('learn',.5,1).kl,0);
near(certificate('learn',1,1).kl,60*Math.log(2));
for(let j=50;j<=100;j++)assert.ok(certificate('learn',j/100,1).total>.5);
for(const m of [24,256]){
  const [a,b,...rest]=experiment(m,3),z=rest.at(-1);
  near(a.drift,0);near(a.gap,0);near(a.linear,a.fitted);
  const first=POINTS.map(([,y],i)=>POINTS.reduce((s,[,t],j)=>s+eta*a.base[i*6+j]*t,-y));
  near(Math.hypot(...first)/Math.sqrt(6),b.linear);
  for(const x of rest)for(let i=0;i<6;i++)for(let j=0;j<6;j++)near(x.delta[i*6+j],x.delta[j*6+i]);
  assert.ok(z.fitted<.012&&z.linear<.003);
  assert.ok(Math.abs(z.drift-(m===24?.7882:.0386))<.0001);
  assert.ok(Math.abs(z.gap-(m===24?.2054:.0110))<.0001);
}
console.log('Learning theory passed. Sign enumeration and variance, sample separation, paired tangent trajectories.');
