// node tools/depth/chapter19.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {graph}=await load('islecut'),{whiten}=await load('noiseaxis'),{recommend}=await load('emptyseat');
const {embed,compare,agreement}=await load('bridgemap');
for(let t=0;t<=20;t++)for(const k of ['radius','union','mutual']){
  const a=graph(t/10,k);
  near(a.values.filter(x=>x<1e-9).length,a.ids.length===7?1:2);
  assert.ok(a.values[1]<=a.cut+1e-8);
  near(a.cut,a.ids.length===7?1/7+1/9:0);
}
near(whiten(.0001,.01,'exact').jump,1);near(whiten(.0001,.01,'floor').variance,.01);
near(whiten(0,.01,'floor').jump,.1);near(whiten(0,.01,'exact').gain,0);
for(const [k,n,r] of [['cold',24,1131],['warm',24,78],['expose',16,257]]){
  const a=recommend(k),test=a.cells.filter(p=>p.s==='test');
  near(test.length,n);near(Math.round(a.test*1000),r);
  if(k==='cold')test.forEach(p=>near(p.pred,3));
  if(k==='expose'){near(Math.round(a.hidden*1000),178);near(a.cells.filter(p=>p.s==='hidden').length,56);}
}
near(agreement([1,1,2],[2,2,1]),1);
const a=embed(8,1,0),b=compare(a,embed(8,2,0)),d=compare(a,embed(2,1,0));
near(b.ari,1);near(b.recall,172/225);near(d.bridge.filter(Boolean).length,7);
for(const drop of [0,1,2]){
  const q=compare(a,embed(8,1,drop));near(q.ids.length,drop?36:45);
  for(const [i,t] of q.neighbours){assert.ok(!t.before.includes(i)&&!t.after.includes(i));near(t.after.length,5);}
  for(let i=36;i<44;i++)assert.ok(q.neighbours.get(i).before.includes(i+1)||q.neighbours.get(i+1).before.includes(i));
}
console.log('Unsupervised learning passed: isolate removal, spectra, noise gains, exposure masks and map recovery.');
