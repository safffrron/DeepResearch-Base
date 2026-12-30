// node tools/depth/chapter26.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const {normalCDF,inverse,grid}=await load('fieldgrid'), {pairing}=await load('splitmotion');
const {trajectory}=await import('../../src/js/diffusion.js');
near(normalCDF(1),.8413447460685429);near(inverse(.975,normalCDF),1.959963984540054);
for(const method of ['euler','heun']){
  const q=grid(method,4),[a,b,c,d]=q.cases;
  for(const v of [a,b])for(const i of [0,100,223,256,511]){
    near(v.out[i],trajectory(q.starts[i],v.calls,method).at(-1)[1]);
  }
  near(b.right,.5);near(d.right,.625);assert.ok(d.own<.01&&d.rms>1&&b.rms<.003);
  if(method==='euler'){
    near(c.right,333/512);near(c.rms,1.240095590);near(d.own,.00765128);
  }
}
for(const r of [-.9,0,.4,.9,1]){
  let total=0;
  for(let j=0;j<10000;j++){
    const a=pairing(r,(j+.5)/10000);
    near(a.variance+a.energy,2*(1-r));total+=a.variance/10000;
  }
  const m=pairing(r,.5);near(total,m.confusion);near(m.energy,0);near(m.variance,2*(1-r));
}
near(pairing(0,0).bending,2-Math.PI/2);
console.log('Diffusion passed. Paired Euler and Heun, wrong mixture odds, normal quantiles and both flow matching residuals.');
