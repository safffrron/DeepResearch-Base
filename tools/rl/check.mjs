// Run node tools/rl/check.mjs from the project root. No network or packages.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {learning} from '../../src/js/learned-values.js';
import {experiment,summary,steps,names} from './learn.mjs';
globalThis.matchMedia=()=>({matches:false});
const {states,rewards,targets,mixWeights,deltas,advantage,actor,both,ticks,title}=await import('../../src/js/returns.js');
const fig=name=>import(new URL('../../src/js/figures/'+name+'.js',import.meta.url));
const {onestep}=await fig('onebootstrap'),{next}=await fig('newaction');
const {winner}=await fig('maxnoise'),{updates}=await fig('featurestep');
const {factor}=await fig('unstableline'),{ages}=await fig('replayage');
const {forecast}=await fig('horizoncost'),{baseline}=await fig('basecut');
const {soft}=await fig('softchoice'),{geometry}=await fig('curvetwist');
const {surrogate}=await fig('clipcredit'),{jet}=await fig('continuousjet');
const {shape}=await fig('shapedfare'),{swarm}=await fig('pairedruns');
let count=0;
const sum=a=>a.reduce((s,x)=>s+x,0);
const derivative=(f,z,h=.00001)=>(f(z+h)-f(z-h))/(2*h);
function close(a,b,tol=1e-9){
  assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);count++;
}
const slug='decisions/reinforcement-learning';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',29],['data-figure=',20],['<li id="ref-',24]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
for(const [,id] of html.matchAll(/data-about="([^"]+)"/g))assert.ok(html.includes('<h2 id="'+id+'">'));
const G=[9.5521,6.169,2.41,4.9,1],err=[3,-1.5,2,-1.5,-4];
for(let t=0;t<5;t++){
  close(targets(t).at(-1),G[t]);close(deltas()[t],err[t]);
  for(const v of [[10,5,0],[10,5,8],[0,0,0],[4,1,2]])for(let j=0;j<=100;j++){
    const l=j/100,w=mixWeights(5-t,l),a=targets(t,v);
    close(sum(w),1);close(w.at(-1),l**(4-t));
    close(sum(w.map((p,i)=>p*a[i])),advantage(t,l,v)+v[states[t]]);
    let y=v[states[5]];
    for(let i=4;i>=t;i--)y=rewards[i]+.9*((1-l)*v[states[i+1]]+l*y);
    close(y,v[states[t]]+advantage(t,l,v));
  }
}
close(advantage(0,.8),1.32197376);
close(onestep(5,5,.25,true),4);close(onestep(5,5,.25,false),5.125);
for(let j=0;j<=100;j++)for(let b=0;b<=10;b++){
  const p=j/200,{expected,variance,optimal}=next(2*p,10,b),y=1+.9*b;
  close(expected,10*(1-p)+p*y);close(variance,(1-p)*(10-expected)**2+p*(y-expected)**2);close(optimal,10);
}
for(let n=1;n<=12;n++){
  let total=0;
  for(let mask=0;mask<2**n;mask++)total+=Math.max(...Array.from({length:n},(_,k)=>mask&(1<<k)?2:-2));
  close(winner(n,2,0).single,total/2**n);close(winner(n,2,.3).double,.3*total/2**n);
}
for(const a of [.01,.1,.2,1]){
  for(let i=-20;i<=20;i++){
    const w=i/10,[semi,full]=updates(w,a);
    close(semi,w-a*derivative(x=>.5*(1.8*w-x)**2,w));
    close(full,w-a*derivative(x=>.5*(1.8*x-x)**2,w));
  }
  for(let i=0;i<=95;i++){
    const p=i/100,r=1/(1-p);
    close(factor(p,a),p+(1-p)*(p*(1+a*r*.8)+(1-p)*(1-a*r*.4)));
  }
}
for(let t=1;t<=48;t++)for(const k of [1,3,8,12])for(const b of [1,12,48]){
  const a=ages(t,b,k);close(a.mean,sum(Array.from({length:a.count},(_,i)=>i))/a.count);
  close(a.target,t-k*Math.floor(t/k));
}
close(actor(0).d[1],9/31);close(actor(0).grad,1.6155,.00001);
for(let i=-100;i<=100;i++){
  const z=i/20,q=actor(z);
  close(q.grad,derivative(t=>actor(t).v[0],z),1e-7);
  close(sum(q.d),1);close(q.v[0],4+.9*(.75*q.v[0]+.25*q.v[1]));
  close(q.v[1],(1-q.p)*(1+.9*q.v[1])+q.p*(-2+.9*q.v[0]));
  for(const u of [-1,-.4,.2,.8,1])close(jet(z,u).grad,derivative(t=>1-(Math.tanh(t)-u)**2,z),1e-8);
}
for(let i=1;i<100;i++){
  const p=i/100;
  for(const b of [0,1,1.8,4.2,5,6]){
    const q=baseline(p,b),x=(1-p)*(5-b),y=-p*(1-b);
    close(q.mean,p*x+(1-p)*y);close(q.variance,p*(x-q.mean)**2+(1-p)*(y-q.mean)**2);
    close(baseline(p,q.best).variance,0);
  }
  for(const scale of [.1,.5,1,3,5])for(const k of [0,.1,1,2]){
    const q=geometry(p,scale,k);
    close(q.f,scale**2*(p*(1-p)**2+(1-p)*p**2));
    close(q.natural,p*Math.exp(k)/(1-p+p*Math.exp(k)));
  }
  for(const e of [.01,.2,.5,.6])close(surrogate(p,e),Math.min(2*p-1,e));
}
for(let n=1;n<=30;n++)for(const e of [0,1,3,4])for(const s of [0,1,2]){
  const [b,v,r]=forecast(n,e,s);
  close(b,.81**n*e**2);close(v,sum(Array.from({length:n},(_,i)=>s*s*.9**(2*i))));close(r,b+v);
}
for(let j=1;j<=60;j++)for(const k of [-1,0,1.4,2,3.1,4]){
  const t=j/20,{p,value}=soft(t,k);
  close(sum(p),1);close(value,t*Math.log(Math.exp(2/t)+Math.exp(k/t)+1));
}
for(let i=50;i<=100;i++)for(let v=0;v<=6;v++){
  const g=i/100,q=shape(g,v,true),r=shape(g,v,false);
  close(q.paid-q.raw,g*g*v-2);close(r.paid-r.raw,4*(1-g)+g*v-2);
}

// Re-run the training code and independently score its four possible policies.
assert.deepEqual(steps,ticks);assert.deepEqual(names,title);
assert.deepEqual(experiment(),learning);
const opt=1420/49;
const ready=[250/13,opt,20,20];
for(const noise of learning)for(let t=0;t<steps.length;t++){
  for(const runs of noise){
    assert.equal(runs.length,64);
    for(const run of runs){
      const [code,q,loss]=run[t];
      assert.ok(Number.isFinite(q));close(loss,opt-ready[code]);
    }
  }
  const {d,m,se}=both(noise,t);
  const independent=d.map((_,i)=>ready[noise[2][i][t][0]]-ready[noise[0][i][t][0]]);
  close(m,sum(independent)/64);
  close(se,Math.sqrt(sum(independent.map(x=>(x-m)**2))/(64*63)));
  for(const w of [210,246,316,768,1040]){
    const dots=swarm(d,w);assert.equal(dots.length,64);
    const seen=new Set();
    for(const [x,y] of dots){
      assert.ok(x>3&&x<w-3&&y>30&&y<=155);seen.add([x,y].join(','));
    }
    assert.equal(seen.size,64);
  }
}
const {d,m,se}=both(learning[1],4);
close(m,.5732,.00005);close(se,.5343,.00005);
assert.deepEqual([d.filter(x=>x>0).length,d.filter(x=>x<0).length,d.filter(x=>x===0).length],[9,5,50]);
assert.deepEqual([0,1,2,3].map(c=>learning[1][0].filter(r=>r[4][0]===c).length),[3,51,2,8]);
const table=html.match(/<thead><tr><th>Extra noise[\s\S]*?<\/table>/)[0];
const rows=Array.from(table.matchAll(/<tr><td>(.*?)<\/tr>/g),x=>x[0].split(/<[^>]+>/).filter(Boolean));
assert.equal(rows.length,8);
for(const [noise,n,rule,...cells] of rows){
  const result=summary(learning[noise==='None'?0:1][names.indexOf(rule)],steps.indexOf(+n.replace(',','')));
  result[0]*=64;result.forEach((v,i)=>close(v,+cells[i],.000051));
}
console.log('Reinforcement learning passed.',count,'numerical checks. Derivatives, return identities, all 384 training runs, paired outcomes and printed table agree.');
