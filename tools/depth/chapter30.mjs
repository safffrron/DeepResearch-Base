// node tools/depth/chapter30.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {replay}=await load('targetclock'),{paths}=await load('stopbranch');
const {batch}=await load('twomasks'), {epochs}=await load('epochroll');
const {entropy,jac}=await load('bounddial');
for(const [b,k,steady,post] of [[1,1,.399,.9164],[1,8,.3125,1.3839],[32,1,.5018,1.7932],[32,8,.3993,1.867]]){
 let s=0,m=0;
 for(let seed=1;seed<=128;seed++){
   const r=replay(b,k,seed);m+=r.post/128;
   r.history.slice(17,48).forEach(q=>s+=(q.q-3)**2/(31*128));
   assert.ok(r.history.every((u,j)=>u.j<=j&&j-u.j<b));
 }
 assert.ok(Math.abs(Math.sqrt(s)-steady)<.0001&&Math.abs(m-post)<.0001);
}
near(paths(1).actor,0);near(paths(1).leak,-.31326168751822286);
near(paths(0).critic+paths(0).actor,-1.5);
batch().adv.forEach((v,i)=>near(v,[1.124,1.7,.08,-1][i]));
near(batch('reset').adv[0],-.172);near(batch('join').adv[1],1.7+.72*.08);
near(batch('join',0).adv[0],batch('right',0).adv[0]);near(batch('end').adv[1],-1);
near(entropy(0,1),.66980411822);near(entropy(2,1),-1.36665849629);
near(entropy(2,3)-entropy(2,1),Math.log(3));near(jac(100),jac(-100));
const a=epochs(.5);
for(const r of a){assert.ok(Object.isFrozen(r.old));assert.deepEqual(r.old,a[0].old);}
near(a[0].grad,.52225);near(a[1].theta,.261125);near(a[2].theta,.38038654987);
near(a[1].kl,.01321006286);near(a[2].kl,.0277847815);near(a[1].outside,.25);
assert.ok(!a[1].active[0]&&a[2].ratio[0]>a[1].ratio[0]&&a[1].sampled<0);
near(epochs(.5,true)[2].theta,.49037550506);
console.log('RL passed. Replay, gradient stops, truncation, bounded densities and frozen-policy reuse.');
