// node tools/depth/chapter7.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {response,two}=await load('binhunt');
const {plan,model}=await load('splitnoise');
const {errors}=await load('steporder');
const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);
for(const kind of ['box','hann']){
  near(response(0,kind),1);near(response(.5,kind),kind==='box'?2/Math.PI:8/(3*Math.PI));
  assert.equal(two(0,1.2,kind)<two(.6,1.2,kind),kind==='box');
  for(let i=-50;i<=50;i++){
    let u=0,v=0;
    for(let j=0;j<2048;j++){
      const t=(j+.5)/2048-.5,w=kind==='box'?1:1+Math.cos(2*Math.PI*t);
      u+=w*Math.cos(2*Math.PI*i/100*t);v+=w;
    }
    near(response(i/100,kind),u/v,1e-6);
  }
}
for(const L of [64,128,256,512,1024])for(const ov of [0,.5,.75]){
  const a=plan(L,ov),b=model(L,ov);
  near(a.starts.at(-1)+L,1024);
  near(b.mean,1,.12);
  const x=Array.from({length:1024},(_,j)=>Math.cos(2*Math.PI*j/8));
  near(a.at(128)(x),L/6);
  assert.equal(b.values.length,128);
}
const long=model(512,.5),short=model(64,.5);
near(long.variance,.304,.0005);near(short.variance,.041,.0005);
assert.equal(long.spectrum(0).dip,true);assert.equal(short.spectrum(0).dip,false);
for(const [name,p] of [['euler',1],['midpoint',2],['rk4',4]]){
  for(let k=0;k<=6;k++){
    const a=errors(name,k),b=errors(name,k+1),c=errors(name,k+2);
    assert.ok(a.local>b.local&&a.global>b.global&&b.global>c.global);
    if(k===6){
      near(Math.log2(a.local/b.local),p+1,.02);
      near(Math.log2(a.global/b.global),p,.02);
      near(Math.log2((a.end-b.end)/(b.end-c.end)),p,.03);
    }
  }
}
console.log('Passed window quadrature, segment power, paired trial variances and dip checks, local and global orders.');
