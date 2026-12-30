// node tools/depth/chapter20.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {probe}=await load('kinkcheck'),{norm}=await load('meanorbit');
const {messages}=await load('ringtwins'),{game}=await load('copycredit');
for(const h of [.1,.01,.001,.0001]){
  const q=probe(.2,h,'fixed');near(q.fd,2.12+h*h);near(q.back,2.12);
  near(probe(.2,h,'flip').fd-q.fd,(.2-h)/h);near(probe(.2,h,'bug').back,.12);
  near(probe(0,h,'fixed').fd,1+h*h);
}
for(const e of [.000001,.0001,.01])for(const a of [.0001,.001,.01,.1,1]){
  const t=norm(a,0,e,true);
  for(const b of [-2,-.1,0,1,2]){
    near(t.signal,norm(a,b,e,true).signal);
    const q=norm(a,b,e,false);near(q.signal**2+q.common**2,1-e*q.gain**2);
  }
  near(t.radial,e/(a*a+e)**1.5);
}
for(let t=0;t<=16;t++){
  const both=[false,true].map(k=>messages(k,'mark',t));
  for(const [j,u] of both.entries()){
    near(u.sum,1);near(messages(!!j,'triangle',t).sum,6*j);
    near(messages(!!j,'ones',t).energy,6);
  }
  if(t===2){near(both[0].energy,19/81);near(both[1].energy,1/3);}
}
for(let i=50;i<=100;i++)for(const mode of ['conditional','fixed','background']){
  const {phi,paths,base}=game(mode,i/100);
  near(phi[0]+phi[1],1-base);
  near(phi[1],mode==='conditional'?(i/100-.5)/2:0);
  for(const [a,b] of paths)near(a+b,1-base);
}
console.log('Neural networks passed: mask replay, one-sided limits, Jacobian gains, graph symmetry and Shapley games.');
