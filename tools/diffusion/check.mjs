// Run with node tools/diffusion/check.mjs from a fresh checkout.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {angle, end, coeff, oracle, advance, trajectory} from '../../src/js/diffusion.js';
import {table} from '../../src/js/oracle-table.js';
globalThis.matchMedia=()=>({matches:false});
const figure = key=>import(new URL('../../src/js/figures/'+key+'.js', import.meta.url));
const {law}=await figure('energyrack');
const {variance}=await figure('stepbias');
const {walk}=await figure('longwalk');
const {combine}=await figure('targettip');
const {develop}=await figure('mistframe');
const {rotate}=await figure('noiserotate');
const {kernel}=await figure('kernelwidth');
const {guide}=await figure('guidinglens');
const {radius}=await figure('shrinkbell');
const {current}=await figure('rivercross');
const {pair}=await figure('pathcouple');
const {budget}=await figure('patchcost');
const {lesson}=await figure('halfteacher');
const close=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<tol,x+' differs from '+y);
for(const temp of [.15,.5,1,3])for(const offset of [-1000,0,1000])for(const k of [-1.5,0,.35,1.5]){
  const {p,logZ}=law(k,temp,offset);
  close(logZ,Math.log(4*Math.cosh(k/temp)*Math.cosh(.7/temp))-offset/temp);
  close(p.reduce((s,v)=>s+v),1);close(p[1]+p[3],1/(1+Math.exp(-2*k/temp)));
}
for(const h of [.05,.4,1,1.95])close((1-h)**2*variance(h)+2*h,variance(h));
for(const width of [.25,.35,1.5])assert.ok(walk(0,width,1).every(Number.isFinite));
for(const x of [-2,-.2,0,.2,2])for(const s of [.3,.8,1,1.8]){
  const {score}=combine(x,s);
  close(score,(Math.tanh(x/(s*s))-x)/(s*s));
}
for(const side of [1,-1]){
  const result=develop(end,1,side);
  close(result.p,.5);
  assert.ok(result.guess.every(x=>x===1||x===.5||x===0));
  close(develop(angle(1),2,side).p,(1+side)/2);
}
for(const d of [0,1,15,45,75,89,90])for(const x of [-2,-.01,0,.01,.55,2]){
  const t=angle(d),[a,b]=coeff(t);
  const [u,v]=rotate(x,.8,t);
  close(a*u-b*v,x); close(b*u+a*v,.8);
  const q=oracle(x,t);
  close(a*q.clean+b*q.noise,x);
  close(a*x-b*q.velocity,q.clean);close(b*x+a*q.velocity,q.noise);
  const e=1e-6;
  close(q.score,(Math.log(oracle(x+e,t).density)-Math.log(oracle(x-e,t).density))/(2*e),1e-7);
  const s=t/2,[c,f]=coeff(s);
  close(advance(x,t,s,'ddim'),c*q.clean+f*q.noise);
  close(oracle(x,t,0,1).velocity,0);
}
for(const beta of [.05,.5,.8,.95])for(const c of [.2,.5,.9,.97]){
  const x=.41, q=kernel(x,c,beta);
  const student=(x+beta*(Math.sqrt(c*(1-beta))*(2*q.p-1)-x)/(1-c*(1-beta)))/Math.sqrt(1-beta);
  close(student,q.mean);
  const dx=.001;
  let m=0,v=0,total=0;
  for(let i=-12000;i<=12000;i++) {
    const z=dx*i,p=q.exact(z)*dx;
    total+=p; m+=z*p; v+=(z-q.mean)**2*p;
  }
  close(total,1);close(m,q.mean);close(v,q.var0+q.spread);
}
close(kernel(0,.5,.5).var0+kernel(0,.5,.5).spread,5/9);
for(const sigma of [.25,.85,1,1.3]){
  close(guide(sigma,1).avg,1,.001);close(guide(sigma,0).avg,0,1e-7);
}
for(const steps of [2,4,8,16,32,64,128])for(const kind of ['ddim','euler','heun']){
  close(trajectory(1,steps,kind,0,1).at(-1)[1],kind==='ddim'?radius(steps):1);
}
assert.ok(radius(122)<.99&&radius(123)>.99);
for(const rho of [-.95,0,.2,1])for(const u of [0,.1,.5,.6,1]){
  const q=current(u,rho),h=1e-6;
  close((current(u+h,rho).variance-current(u-h,rho).variance)/(4*h),q.variance*q.slope);
}
assert.ok(pair('near').cost<pair('mix').cost);
assert.equal(table.length,21);
close(table[2][3],.9999196,1e-6);
const result=(n,method)=>table.find(a=>a[0]===n&&a[1]===method)[2];
assert.ok(result(16,'heun')>result(16,'euler')&&result(32,'heun')<result(32,'euler'));
for(const x of [-1.8,-.3,0,.65,1.8])for(const n of [2,4,8,16,32,64]){
  const a=lesson(x,n);
  close(Math.cos(end/n)*x-Math.sin(end/n)*a.target,a.two);
}
const cost=budget(512,8,2,1024),smaller=budget(512,8,1,1024);
assert.equal(cost.n,1024);close(cost.pairs/(cost.dense+cost.pairs),1/7);
close((smaller.dense+smaller.pairs)/(cost.dense+cost.pairs),40/7);
const slug='modelling/energy-and-diffusion';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [tag,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',25],['data-figure=',16],['<li id="ref-',23]])assert.equal(html.split(tag).length-1,n);
for(const [n,method,value] of table) {
  const row=table.filter(r=>r[0]===n).map(r=>'<td>'+r[2].toFixed(5)+'</td>').join('');
  assert.ok(html.includes('<th scope="row">'+n+'</th>'+row),method+' at '+n+' calls');
}
const topics=Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]).flatMap(s=>s.split('; '));
assert.deepEqual(topics.sort(),outline[slug].flatMap(s=>s[1]).sort());
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await figure(name)).default,'function');
console.log('Energy and diffusion passed. Energies, scores, noising, reverse kernels, guidance, paths, solvers, costs, distillation and structure agree.');
