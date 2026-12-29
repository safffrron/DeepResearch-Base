// node tools/depth/chapter17.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const e=await load('edgeblind'),{twins}=await load('neartwin'),{round}=await load('losswalk');
const {gains,cuts}=await load('binstep'),{compact}=await load('featurebook');
const {train,mid,end}=e.samples();
const data=[train,mid,end];
assert.equal(new Set(data.flat().map(p=>p[0])).size,51);
for(const [kind,errors] of Object.entries({'1':[132,133,175],'3':[49,69,1421],'5':[44,60,287],tree:[26,90,553],rbf:[40,59,1111]})){
  const f=e.fitted(train,kind);
  assert.deepEqual(data.map(d=>Math.round(e.rmse(f,d)*1000)),errors);
}
for(const s of [.01,.05,.2])for(let i=-80;i<=80;i++){
  const a=twins(s,i/1000);
  a.w.forEach((w,j)=>{
    const dot=a.c*(1-a.fit[0])+(j?-s:s)*(i/1000-a.fit[1]);
    if(w>1e-10)near(dot,.2);else assert.ok(Math.abs(dot)<=.2+1e-10);
  });
}
for(const logit of [true,false]){
  const a=round(1,logit);
  near(a.terms[0].cut,2.5);near(a.terms[0].a,-.6);near(a.terms[0].b,.15);
  for(let k=0;k<=24;k++)near(round(k,logit).fit(10),round(k,logit).fit(14));
}
for(let l=0;l<=4;l++){
  const a=gains(cuts.coarse,l),b=gains(cuts.fine,l);
  near(b.best,3);near(gains(cuts.shift,l).best,3);
  if(l===1){near(a.best,4);near(a.gains[2]-a.gains[3],29/6);}
}
for(let m=1;m<=14;m++){
  const {freq,weights,predict,similarity}=compact(train,m,712);
  near(weights.length+freq.length,3*m);near(similarity(0),1);
  const kernel=e.kernel(train,(x,z)=>similarity(x-z));
  for(let i=-10;i<=20;i++)near(kernel(i/10),predict(i/10));
  if(m===14)assert.deepEqual([mid,end].map(d=>Math.round(e.rmse(predict,d)*1000)),[58,1318]);
}
console.log('Supervised learning passed: fixed splits, KKT, stumps, histogram gains and primal/dual parity.');
