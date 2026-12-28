// Run node tools/offline/check.mjs. No third-party modules or network.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {rates,sizes,lengths,quality,exact,sample,bandit,fitGap,expectile,drift,preference,pickBest} from '../../src/js/ledger.js';
import {trials} from '../../src/js/log-results.js';
import {study,repetitions} from './logs.mjs';
globalThis.matchMedia=()=>({matches:false});
const fig=key=>import(new URL('../../src/js/figures/'+key+'.js',import.meta.url));
const {audit}=await fig('auditfour'),{ticket}=await fig('prefixbill');
const {identified}=await fig('missingpress'),{decisions}=await fig('backwardleak');
const {collection}=await fig('labelfork'),{loss}=await fig('pairscore');
let count=0;
function close(a,b,tol=1e-9){assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);count++;}
const slug='decisions/offline-and-imitation-learning';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',28],['data-figure=',16],['<li id="ref-',16]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
for(const [,id] of html.matchAll(/data-about="([^"]+)"/g))assert.ok(html.includes('<h2 id="'+id+'">'));
close(audit(.75,.5).norm,.875);close(audit(1,.25).ordinary,2);
close(ticket(.9,.5).prefix,6.2064);close(ticket(.9,.5).full,3.4992);
close(ticket(1,.5).prefix,6);close(ticket(1,.5).full,0);
for(let i=1;i<=100;i++)for(let j=0;j<=100;j++){
  const g=i/100,m=j/100,r=bandit(.5,g,m);
  const success=m+(1-m)/g,fail=m-m/g;
  close(r.dr,.5*m+.5*(.9*success+.1*fail));
  close(r.dr-quality,r.bias);
}
// Enumerate every trajectory up to six labels, including failing and
// successful Standard labels. For DR use the backward score recursion.
for(const q of [.25,.5,.75,1])for(let H=1;H<=6;H++){
  const total=[0,0,0,0,0],mse=[0,0,0,0,0];
  let empty=0,prob=0;
  for(let id=0;id<4**H;id++){
    let chance=1,pay=0,full=1,local=0;
    const ys=[],ratios=[];
    for(let t=0;t<H;t++){
      const branch=(id>>(2*t))&3,fine=branch<2,y=branch%2;
      const pass=fine ? .9 : .5,ratio=fine?1/q:0;
      chance*=(fine?q:1-q)*(y?pass:1-pass);
      pay+=y;full*=ratio;local+=ratio*y;ys.push(y);ratios.push(ratio);
    }
    const dr=b=>{
      let estimate=0;
      for(let j=H-1;j>=0;j--){
        const val=(H-j)*b;
        estimate=val+ratios[j]*(ys[j]+estimate-val);
      }
      return estimate;
    };
    if(!full)empty+=chance;
    prob+=chance;
    [full*pay,dr(0),dr(.8),dr(.9),local].forEach((v,j)=>{
      total[j]+=chance*v/H;mse[j]+=chance*(v/H-.9)**2;
    });
  }
  close(prob,1);
  for(const n of sizes){
    const e=exact(H,n,q);
    close(empty**n,e.empty,1e-8);
    total.forEach((v,j)=>{close(v,quality);close(Math.sqrt(mse[j]/n),e.errors[j],1e-8);});
  }
}
close(exact(10,256,.5).empty,.7787056585);
const initial=sample(0,.5,256)[1][5];
assert.equal(initial.count,0);assert.equal(initial.norm,null);close(initial.est[1],.62109375);close(initial.est[2],.90171875);close(initial.est[4],.92265625);
const another=sample(6,.5,256)[1][5];
assert.equal(another.count,1);close(another.est[0],3.6);close(another.norm,.9);
for(let j=0;j<=100;j++){
  const t=j/100;
  for(let k=0;k<=100;k++){
    const x=k/100,[a,b,v]=identified(t,x);
    close(b-a,t);close(v,.6*(1-t)+x*t);assert.ok(a<=v&&b>=v);
    const d=decisions(3*t,x);
    close(d.actual,d.first>.7?0:.7);
  }
}
for(let j=1;j<100;j++)for(let k=0;k<=100;k++){
  const f=j/100,a=k/100,r=fitGap(f,.6,.9,a);
  close((1-f)*(r.a-.6)+a*(f-r.p),0);
  close(f*(r.b-.9)+a*(r.p-f),0);
  close((1-f)*r.a+f*r.b,.6+.3*f);
  const u=expectile(f,a);
  close(a*f*(3-u),(1-a)*(1-f)*(u-1));
}
close(fitGap(.1,.6,.9,.0675).d,0);
for(const e of [0,.01,.02,.05,.1,.2])for(const r of [0,.2,.6,.8,1])for(let h=1;h<=100;h++){
  const lambda=1-e-r,v=e+r?e/(e+r):0,d=drift(e,r,h);
  close(d.bad,v*(1-lambda**h));
  close(d.loss,v?v*(h-lambda*(1-lambda**h)/(1-lambda)):0);
  const a=collection(1-e,r,h),b=drift(e*(1-r),r,h-1);
  close(a.queries,b.loss);
}
for(let k=-50;k<=50;k++)for(const y of [0,.1,.5,.8,1]){
  const d=k/10,eps=.00001;
  const q=preference(d,.2,.5);
  close((loss(d+eps,y)-loss(d-eps,y))/(2*eps),q.vote-y,1e-8);
  close(q.prob,.2*Math.exp(2*d)/(.8+.2*Math.exp(2*d)));
}
for(let k=0;k<=30;k++)for(let n=1;n<=100;n++){
  const f=k/100,r=pickBest(n,f);
  close(r.proxy,.8*(1-f)**n+1-(1-f)**n);
  close(r.actual,.8*(1-f)**n+.2*(1-(1-f)**n));
}
assert.deepEqual(study(),trials);
for(const [j,blocks] of trials.entries())for(const [i,row] of blocks.entries())for(const [k,a] of row.entries()){
  const expected=exact(lengths[k],sizes[i],rates[j]);
  assert.ok(a.empty>=0&&a.empty<=repetitions);
  for(const x of [...a.rms,...expected.errors])assert.ok(x>=.001&&x<=10);
}
const rows=Array.from(html.match(/<thead><tr><th>Fine chance[\s\S]*?<\/table>/)[0].matchAll(/<tr><td>(.*?)<\/tr>/g),x=>x[0].split(/<[^>]+>/).filter(Boolean));
assert.equal(rows.length,6);
for(const [q,h,empty,...values] of rows){
  const r=trials[rates.indexOf(+q)][1][lengths.indexOf(+h)];
  assert.equal(+empty.replace(',',''),r.empty);
  values.forEach((v,i)=>close(+v,r.rms[i],.0000051));
}
console.log('Offline and imitation learning passed.',count,'numerical checks, exact short trajectories, all 42 log settings, offline fits, recovery, votes and printed results agree.');
