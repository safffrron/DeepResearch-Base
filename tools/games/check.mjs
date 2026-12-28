// node tools/games/check.mjs. No packages or network access.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {blue,amber,contract,settings,licence,predictive,search,signal,inspect,play,
  response,models,ucb,budget,mean} from '../../src/js/dispatch.js';
import {orders} from '../../src/js/order-results.js';
import {collect,describe,difference,seeds} from './orders.mjs';
globalThis.matchMedia=()=>({matches:false});
const fig=key=>import(new URL('../../src/js/figures/'+key+'.js',import.meta.url));
const {leak}=await fig('modelleak'),{costs}=await fig('rollouttail');
const {reports}=await fig('inspectlog');
let count=0;
function close(a,b,tol=1e-9){
  assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);count++;
}
const slug='decisions/world-models-and-games';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',28],['data-figure=',15],['<li id="ref-',17]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
for(const [,id] of html.matchAll(/data-about="([^"]+)"/g))assert.ok(html.includes('<h2 id="'+id+'">'));
const product=(a,n)=>Array.from({length:n},(_,i)=>a+i).reduce((s,x)=>s*x,1);
const betaf=(a,b)=>product(1,a-1)*product(1,b-1)/product(1,a+b-1);
for(let h=1;h<=12;h++){
  close(licence(blue,h).boundary**h,.6);
  for(let k=0;k<=20;k++){
    close(predictive(k,20,h),betaf(k+1+h,21-k)/betaf(k+1,21-k));
    assert.ok(predictive(k,20,h)+1e-12>=((k+1)/22)**h);
  }
}
for(let t=0;t<=25;t++)for(let k=0;k<100;k++){
  const e=t/100,g=k/100,q=leak(e,g);
  close(q.gap,g*e/((1-g)*(1-g+g*e)));
  assert.ok(q.gap<=q.bound+1e-10);
}
for(let h=0;h<=30;h++)for(const e of [0,.15,.5,1])for(const v of [0,1,2.5,5]){
  let total=v;
  for(let i=0;i<h;i++)total=e+.9*total;
  close(costs(h,e,v)[2],total);
}
const path=search(0,.93,[1,2,3,4,5,6,7,8]);
assert.deepEqual(path.map(v=>v.b),[-1,0,1,-1,0,-1,1,-1]);
assert.deepEqual(path.map(v=>v.r),[.6,1,1,.6,0,.6,0,.6]);
assert.equal(ucb({visits:0,total:0},0),Infinity);
close(ucb(path[2].edges[0],3),.6+Math.sqrt(2*Math.log(3)));
close(ucb(path[2].edges[1],3),1+Math.sqrt(Math.log(3)));
for(const p of [0,.5,.84,.89,.93,1]){
  for(const s of [0,1,7,25,63]){
    const log=search(s,p,Array.from({length:256},(_,i)=>i+1));
    let ordinary=0,B=0,A=0,paid=0;
    for(const row of log){
      if(row.b===-1)ordinary++;
      else {if(row.b)A++;else B++;paid+=row.r;}
      const [ord,rush,b,a]=row.edges;
      assert.deepEqual([ord.visits,rush.visits,b.visits,a.visits],[ordinary,B+A,B,A]);
      close(ord.total,.6*ordinary);close(rush.total,paid);close(rush.total,b.total+a.total);
      close(mean(rush),B+A?paid/(B+A):0);
      assert.equal(row.plan,ordinary>=A+B?0:B>=A?1:2);
    }
  }
}
const logs=collect();
assert.deepEqual(orders,describe(logs));
const real=[contract,blue**5,amber**5];
for(let i=0;i<seeds;i++){
  const rates=models(i);
  for(const [j,rate] of rates.entries())for(let k=0;k<budget.length;k++){
    const r=logs[j][k][i],tries=[contract,rate**5,amber**5];
    assert.equal(r.t,budget[k]);
    close(r.loss,Math.max(...real)-real[r.plan]);
    close(r.modelLoss,Math.max(...tries)-tries[r.plan]);
    assert.ok(r.loss<=r.modelLoss+2*Math.abs(rate**5-blue**5)+1e-10);
  }
}
const [delta,se]=difference(logs,1,0,5);
close(delta,.037857,5.1e-7);close(se,.000372,5.1e-7);
const rows=Array.from(html.match(/<thead><tr><th>Blue model[\s\S]*?<\/table>/)[0].matchAll(/<tr><th scope="row">(.*?)<\/tr>/g),x=>x[0].split(/<[^>]+>/).filter(Boolean));
assert.equal(rows.length,7);
for(const [name,n,a,b,c,model,loss] of rows){
  const q=orders[settings.indexOf(name)][budget.indexOf(+n.replace(',',''))];
  assert.deepEqual(q.counts,[a,b,c].map(x=>+x.replace(',','')));
  close(q.modelLoss,+model,5.1e-7);close(q.loss,+loss,5.1e-7);
}
for(const [n,j,total,theory] of [[20,2,350,.337574],[200,3,309,.293044]]){
  let p=[1];
  for(let t=0;t<n;t++)p=Array.from({length:p.length+1},(_,k)=>(p[k]||0)*.11+(p[k-1]||0)*.89);
  close(p.reduce((s,v,i)=>s+v*((i/n)**5>.6),0),theory,5.1e-7);
  assert.equal(Array.from({length:seeds},(_,i)=>models(i)[j]).filter(v=>v**5>.6).length,total);
}
// Exact horizon-two policy trees via their two state-conditional payoffs.
// This enumeration does not use a Bayesian update or posterior recursion.
function trees(s,c,h){
  const a=[[1,0],[0,1]];
  if(h){
    const left=trees(s,c,h-1);
    for(const x of left)for(const y of left)a.push([s*x[0]+(1-s)*y[0]-c,(1-s)*x[1]+s*y[1]-c]);
  }
  return a;
}
for(const s of [.5,.6,.8,.99,1])for(const c of [0,.02,.06,.16,.4]){
  const plans=trees(s,c,2);
  for(let i=1;i<100;i++){
    const p=i/100,{u,yes,no}=signal(p,s);
    close(u*yes+(1-u)*no,p);
    close(inspect(p,s,c,1).value,Math.max(s-c,p,1-p));
    close(inspect(p,s,c,2).value,Math.max(...plans.map(([x,y])=>p*x+(1-p)*y)));
    close(inspect(p,s,c,3).value,inspect(1-p,s,c,3).value);
    if(s<1)close(reports(p,s,[0,0,0,0,0,0,1,1,1,1,1,1]).at(-1),p);
  }
}
close(inspect(.6,.8,.06,2).value,.7456);
close(reports(.6,.8,[0]).at(-1),6/7);close(reports(.6,.8,[1]).at(-1),3/11);
close(response(1/3,1/3).gap,0);
for(let i=0;i<=100;i++)for(let j=0;j<=100;j++){
  const x=i/100,y=j/100,q=response(x,y);
  close(q.pay,1-x-y+3*x*y);
  close(q.gap,Math.max(...q.rows)-Math.min(...q.cols));
  assert.ok(q.lower<=2/3+1e-12&&q.upper>=2/3-1e-12);
}
for(const method of ['last','average','weights'])for(const rate of [.01,.1,.5,1]){
  let sa=0,sb=0,ca=0,cb=0,paid=0;
  for(const t of play(method,500,rate)){
    sa+=2*t.y;sb+=1-t.y;ca+=2*t.x;cb+=1-t.x;
    paid+=1-t.x-t.y+3*t.x*t.y;
    close((Math.max(sa,sb)-paid+paid-Math.min(ca,cb))/t.i,t.avg.gap);
    close(paid/t.i,t.pay);
    if(method==='weights'){
      const bound=Math.log(2)/rate+rate*t.i/2;
      assert.ok(Math.max(sa,sb)-paid<=bound+1e-8);
      assert.ok(paid-Math.min(ca,cb)<=bound+1e-8);
    }
  }
}
const end=play('weights',500).at(-1);
close(end.now.gap,1.9413,.000051);close(end.avg.gap,.0397,.000051);
console.log('World models passed.',count,'numerical checks, 4096 searches, exact belief trees, game guarantees, publication table and chapter structure agree.');
