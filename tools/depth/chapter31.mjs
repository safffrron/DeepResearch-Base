// node tools/depth/chapter31.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {tickets}=await load('twinplates');
const {cloud}=await load('inkcloud');
const {gains}=await load('bestreply');
const {counterfactual}=await load('secretorder');
for(let k=0;k<=100;k++){
  const p=k/100;
  for(const t of ['now','flat','new']){
    const {shared,actual,full}=tickets(t,p);
    assert.ok(shared>=actual-1e-9);
    near(full-shared,t==='new'?.5:0);
    if(t==='new')near(actual,1+p);
  }
  for(let n=1;n<=32;n++){
    const {law,v,right,exact}=cloud(n,p);
    near(law.reduce((a,b)=>a+b.mass,0),1);
    near(law.reduce((a,b)=>a+b.mass*b.k,0),n*p);
    assert.ok(right<=1+1e-9&&v<=exact+1e-9&&exact-v<=2*Math.sqrt(p*(1-p)/n)+1e-9);
    for(const {k,d} of law)near(d==='Blue'?k/n:d==='Amber'?1-k/n:.74,Math.max(k/n,1-k/n,.74));
  }
}
near(cloud(3,.6).right,.72);near(cloud(4,.6).right,.3456);near(cloud(4,.6).v,.612544);
for(const team of [false,true])for(let a=0;a<=60;a++)for(let b=0;b<=60;b++){
  const {row,col,lo,hi}=gains(a/60,b/60,team);
  assert.ok(Math.min(row,col)>-1e-9);
  assert.equal(row+col<1e-9,a===b&&(a===20||team&&(a===0||a===60)));
  if(!team)near(row+col,hi-lo);
}
for(const e of [0,.2,1]){
  const t=counterfactual(.6,e);
  near(t.leak,1.2);near(t.value,.6);near(t.delta[0],.3);near(t.delta[1],-.3);
  near(t.next,1);near(t.avg*(e+.8),.5*e+.8);
  if(e===.2){near(t.avg,.9);near(t.floor,.1);}
}
near(counterfactual(.1,.2).next,0);
console.log('Games passed. Compression, binomial decisions, equilibria and information-set accounting.');
