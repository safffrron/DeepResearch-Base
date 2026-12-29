// node tools/depth/chapter11.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const load=n=>import('../../src/js/figures/'+n+'.js');
const {beats,examples,edges}=await load('breakarrow');
const {tail}=await load('tailbudget');
const {windowTest}=await load('nullpoint');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
for(const [i,[u,v]] of edges.entries()){
  assert.ok(beats(i,i));
  for(const [,m] of examples)assert.ok(!m[u]||m[v]);
}
for(let k=1;k<=30;k++)for(const mode of ['root','tall']){
  const {first,worst}=tail(1,k,mode);
  near(tail(first-1,k,mode).kept,0);near(tail(first,k,mode).kept,worst);
  for(let n=1;n<=1024;n++){
    const a=tail(n,k,mode),scale=mode==='root'?Math.sqrt(n):n;
    near(a.kept,scale>k?scale/n:0);
    assert.ok(a.kept<=worst+1e-10);
  }
}
for(const p of [0,.1])for(let k=1;k<=12;k++)for(let i=0;i<=100;i++){
  const h=2**-k,v=i/100,{prob,change,truth,proposed}=windowTest(p,h,v);
  const integral=(1-p)*((.5+h)**3-(.5-h)**3)/3;
  near(truth*prob,integral+p*.25);near(proposed*prob,integral+p*v);
  near((proposed-truth)*prob,change);
  if(p===0||v===.25)near(proposed,truth);
}
console.log('Verified convergence witnesses, strict cutoff maxima and event tests with and without an atom.');
