// node tools/depth/chapter32.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {histories}=await load('pathmass');
const {contest}=await load('sealedlog');
const {sweep}=await load('policypress');
const {panel}=await load('raterring');
for(const H of [1,10,24,30]){
  const {rows,ess,avg}=histories(256,H,.9,0);
  near(rows.reduce((s,t)=>s+t.share,0),1);
  near(histories(256,H,.5,0).ess,256);
  for(const {line,bits} of rows){
    const k=bits.filter(Boolean).length;
    near(line.at(-1),k*Math.log2(1.8)+(H-k)*Math.log2(.2));
  }
  if(H===24){near(ess,2.10566122275);near(avg,.13091913829);near(rows[0].share,.6762144887);}
}
let reused=0,held=0;
for(let j=0;j<1000;j++){
  const {idx,best,fresh,cut}=contest(12,j);
  reused+=best>cut;held+=fresh>cut;
  if(!j){assert.equal(idx,491);near(best,22/192);near(fresh,-10/192);}
}
assert.equal(reused,726);assert.equal(held,6);
const run=sweep(0);
assert.deepEqual(run.rows.map(t=>t.rule),['FFF','SFF','SSF','SSS','log']);
near(run.chosen.v,.171223958333);near(run.fresh,.203125);near(run.lower,.08838686731);
for(let i=0;i<=60;i++){
  const {obs,fit,sub,pooled,blind}=panel(i/60);
  near(fit.reduce((s,v)=>s+Math.log(v/(1-v)),0),0);
  assert.ok(pooled>=blind-1e-8&&blind>=sub-1e-8);
  if(i===20){near(pooled,Math.log(2));near(obs[1],8/15);near(sub,.483251087543);}
}
console.log('Offline evaluation passed. False wins in 1000 null searches, reused '+reused+', held out '+held+'.');
