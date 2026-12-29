// Run with node tools/depth/chapter2.mjs. No browser or dependencies.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
globalThis.matchMedia=()=>({matches:false});
const load=name=>import('../../src/js/figures/'+name+'.js');
const {angles}=await load('sinetwins');
const {contact}=await load('tangentfork');
const {sweep}=await load('doubletrace');
const {truncated}=await load('cutpaths');
const {term}=await load('ratiostep');
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e, a+' differs from '+b);
for(let k=-100;k<=100;k++){
  const y=k/100, {a,b,x,slope}=angles(y);
  near(Math.sin(a),y);near(Math.sin(b),y);
  near(Math.cos(a),x);near(Math.cos(b),-x);
  if(Math.abs(k)===100) assert.equal(slope,null);
  else near((Math.asin(y+1e-6)-Math.asin(y-1e-6))/2e-6,slope,1e-7);
  for(const mode of ['plain','cross','square']) for(const branch of [-1,1]){
    const p=contact(y,mode,branch);
    near(p.fx*p.dx+p.fy,0);
    near(mode==='cross'?p.y**2-p.x**2:p.x-p.y**2,0);
    near((contact(y+1e-5,mode,branch).x-contact(y-1e-5,mode,branch).x)/2e-5,p.dx);
  }
}
for(let i=0;i<=360;i++){
  const t=i*Math.PI/180, q=sweep(t);
  near(q.x,q.r*Math.sin(t)); near(q.y,-q.r*Math.cos(t));
  near((q.x-1)**2+q.y**2,1);
  near((sweep(t+1e-5).counted-sweep(t-1e-5).counted)/2e-5,q.r*q.r/2);
  if(i>=180)near(q.covered,Math.PI);
}
near(sweep(2*Math.PI).counted,2*Math.PI);
for(let m=0;m<=4;m++) for(let n=0;n<=4;n++){
  const {a,b,value}=truncated(m,n);
  near(value,Math.log(a)-Math.log(b));
  near(value,truncated(m+1,n+1).value);
}
for(const q of [.5,.9,1,1.1]){
  for(let n=1;n<=17;n++){
    const a=term(n,q);
    near(a.value,(n%2?4:1)*q**n);
    near(a.value*a.ratio,term(n+1,q).value);
    near(a.root,a.value**(1/n));
    near(a.value*q*q,term(n+2,q).value);
  }
  if(q<1)near(Array.from({length:500},(_,i)=>term(i+1,q).value).reduce((a,b)=>a+b), (4*q+q*q)/(1-q*q));
}
const page=await readFile(new URL('../../content/chapters/foundations/calculus.html',import.meta.url),'utf8');
assert.equal((page.match(/class="problem"/g)||[]).length,24);
assert.equal((page.match(/data-figure=/g)||[]).length,28);
console.log('Calculus passed. Both inverse branches, implicit tangents, polar coverage, unequal cutoffs and alternating ratios agree.');
