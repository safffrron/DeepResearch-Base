// Run with node tools/generative/check.mjs. No browser or build needed.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
globalThis.matchMedia = () => ({matches: false});
const app = new URL('../../src/js/', import.meta.url);
const figure = name => import(new URL('figures/' + name + '.js', app));
const {sheets, rule} = await import(new URL('press.js', app));
const {printBatch} = await figure('signpress');
const {decomposition} = await figure('wiregap');
const {metrics} = await figure('fourplates');
const {run} = await figure('pressruns');
const {points, quantise} = await figure('waxcodes');
const {stretch} = await figure('stretchbell');
const {coupling,inverse} = await figure('sheargrid');
const {ripple,logBound} = await figure('unitbins');
const {judge} = await figure('bestjudge');
const {play} = await figure('ganspin');
const {houses,cost,witness} = await figure('shipline');
const {need} = await figure('missingstamps');
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol, a+' differs from '+b);
const sum=a=>a.reduce((s,v)=>s+v,0);
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const log=x=>x?Math.log2(x):0;
assert.equal(new Set(sheets.map(a=>a.join())).size,8);
for(let i=0;i<20;i++) {
  assert.ok(printBatch(i,0).every(rule));
  assert.ok(printBatch(i,1).every(x=>!rule(x)));
}
for(const a of [.02,.15,.5,.9,.98]) for(const q of [0,.19,.5,a,.9,1]){
  const {distortion:d,rate:r,gap:g}=decomposition(a,q);
  close(d+r,1+g);
  if(a===q) close(g,0);
}
for(const a of seq(101,i=>i/100)){
  const {bad,d,r}=metrics(a);
  const coins=sheets.slice(0,4).map(v=>sheets.map(x=>x.reduce((p,u,i)=>p*(1+a*u*v[i])/2,1)));
  const p=seq(8,i=>sum(coins.map(row=>row[i]))/4);
  close(sum(p),1);close(sum(p.slice(4)),bad);
  close(d,-sum(coins[0].map(u=>u*log(u))));
  const row=seq(4,i=>i?(1-a)/4:(1+3*a)/4);
  close(r,2+sum(row.map(v=>v*log(v))));
  for(const b of [.5,1,1.25,1.5,1.75,2]) assert.ok(d+b*r>=Math.min(3,2*b)-1e-10);
  const generated=sheets.map(x=>(rule(x)?1-a:a)/4), real=sheets.map(x=>rule(x) ? .25 : 0);
  const avg=f=>sum(generated.map((p,i)=>p*f(sheets[i])));
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++){
    close(avg(x=>x[i]),0);close(avg(x=>x[i]*x[j]),Number(i===j));
  }
  const product=avg(([u,v,w])=>u*v*w);
  close(product,1-2*a);close((1-product)**2+1-product**2,4*a);
  const mix=real.map((p,i)=>(p+generated[i])/2);
  const kl=p=>sum(p.map((v,i)=>v*log(v/mix[i])));
  close(judge(a).js,(kl(real)+kl(generated))/2);
  close(judge(a).real,real[0]/(2*mix[0]));
}
for(const [b,start,end] of [[1.25,.31,0],[1.25,.32,1],[1.5,.5,0],[1.5,.9,1],[1.6,.5,0],[1.6,.9,1]]){
  let previous=Infinity;
  for(const a of run(start,b,80)){
    const {d,r}=metrics(a);
    assert.ok(d+b*r<=previous+1e-12);previous=d+b*r;
  }
  close(run(start,b,80).at(-1),end,1e-4);
}
close(quantise([0,1,2,3],[0,2,9]).rate,1);
assert.equal(quantise(points,[-.8,-.25,.19,.19]).bins[3].length,0);
for(const u of [-1,-.3,0,.1,1]) for(const a of [-.8,0,.8]) {
  const [x,y]=coupling(u,.75,a,.7);
  const [i,j]=inverse(x,y,a,.7);close(i,u);close(j,.75);
  const eps=1e-5, v=Math.abs(a), map=t=>stretch(t,v);
  const slope=(map(u+eps).x-map(u-eps).x)/(2*eps);
  close(slope,map(u).j);close(map(u).p,slope*map(u).q);
}
for (const a of [0,.15,.85,.99]){
  const p=seq(4096,i=>ripple(i/4096,a));
  close(sum(p)/p.length,1);close(sum(p.map(Math.log))/p.length,logBound(a));
}
for(const step of [.05,.25,.65]) for(const mode of ['both','extra']) {
  const factor=mode==='both'?1+step**2:1-step**2+step**4;
  const game=play(step,40,mode);
  game.forEach(([x,y],i)=>close((x*x+y*y)/factor**i,1));
}
for(const k of [3,4,5]){
  const b=[0,2,k,6,10], f=witness(houses,b);
  close(sum(houses.map((t,i)=>f[t]-f[b[i]]))/5,cost(houses,b));
  assert.ok(f.slice(1).every((t,i)=>Math.abs(t-f[i])<=1));
}
for(const n of seq(100,i=>i+1)){
  const p=n/1e4,k=need(p);
  assert.ok((1-p)**k<=.05&&(1-p)**(k-1)>.05);
}
assert.equal(need(.01,.05/20),597);
const slug='modelling/generative-models';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html', import.meta.url),'utf8');
for(const [tag,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',29],['data-figure=',20],['<li id="ref-',26]]) {
  assert.equal(html.split(tag).length-1,n);
}
const topics=Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]).flatMap(s=>s.split('; '));
assert.deepEqual(topics.sort(),outline[slug].flatMap(s=>s[1]).sort());
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g)) assert.equal(typeof (await figure(name)).default,'function');
console.log('Generative models passed. Probabilities, bounds, training, flows, games, transport, distances, rare events and chapter structure agree.');
