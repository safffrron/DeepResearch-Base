// Node only. Recompute the five corpora and check the interactive examples.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {notices} from '../../src/js/notice-results.js';
import {experiment,summarise,build} from './notice.mjs';
globalThis.matchMedia=()=>({matches:false});
const {codebook,choose,majority,firstPass,nextAnswer,rates,signTest}=await import('../../src/js/counter.js');
const {sum,softmax,logit}=await import('../../src/js/letters.js');
const fig=key=>import(new URL('../../src/js/figures/'+key+'.js',import.meta.url));
const {branches}=await fig('branchdesk'),{cardScores}=await fig('cardcos');
const {terms}=await fig('twinnegative'),{walkLayer}=await fig('traplayer');
const {result}=await fig('neighbourlab'),{support}=await fig('supportbill');
const {actions}=await fig('ticketloop'),{gates}=await fig('scopegate');
const {bounds}=await fig('leakrate'),{calibrate}=await fig('trustboxes'),{report}=await fig('declineline');
let count=0;
const close=(x,y,tol=1e-9)=>{assert.ok(Math.abs(x-y)<tol,x+' differs from '+y);count++};
const slug='modelling/reasoning-retrieval-and-agents';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(let i=0;i<=5;i++)for(let j=0;j<=5;j++)for(const e of [.01,.2,.49]){
  const a=(1-e)**i*e**j,b=(1-e)**j*e**i;
  close(codebook(i,i+j,e),a/(a+b));
}
for(let i=0;i<=100;i++){
  const p=i/100;
  close(majority(3,p),3*p*p-2*p**3);
  for(const n of [1,3,9,21,41]){
    close(majority(n,p,1),p);
    close(majority(n,p)+majority(n,1-p),1);
  }
  for(const n of [1,2,8,16,256]){
    const q=firstPass(n,p,.9,.05);
    let open=1,right=0;
    for(let j=0;j<n;j++){
      right+=open*p*.9;
      open*=p*.1+(1-p)*.95;
    }
    close(open,1-q.hit);close(q.correct,right);
    assert.ok(q.correct<=q.oracle+1e-12);
  }
  for(const b of [1,2]){
    const {best,winner,leaves}=branches(p,b);
    close(sum(leaves),1);
    assert.equal(best,p>=98/149?0:2);
    if(b===2)assert.equal(winner,best);
    else assert.equal(winner,p>=.5?0:2);
  }
  const r=nextAnswer(p,.1,.9);
  close(r.conditional*r.accept,.1*p);
  close(nextAnswer(p,.3,.3).conditional,p);
  for(const c of [.1,.3,.7]){
    const [lo,hi]=bounds(p,c);
    assert.ok(lo>=0&&hi<=1&&hi>=lo);
    close((1-c)*lo,Math.max(0,p-c));
    close((1-c)*hi,Math.min(1-c,p));
  }
}
close(cardScores('dot',1.5)[0],1.2);
close(cardScores('cos',1.5)[0],.8);
for(const mode of ['one','both'])for(const t of [.05,.25,1]){
  const scores=[.7,.8,.35,-.1];
  for(let j=0;j<4;j++){
    const loss=d=>{
      const u=scores.slice();u[j]+=d;
      return -Math.log(sum(softmax(u,t).slice(0,mode==='one'?1:2)));
    };
    close((loss(1e-5)-loss(-1e-5))/2e-5,terms(t,mode).grad[j],1e-7);
  }
}
assert.deepEqual(walkLayer(1).path,[0,1]);
assert.equal(walkLayer(1).out[0],1);
for(let i=2;i<=5;i++)assert.equal(walkLayer(i).out[0],5);
assert.deepEqual(experiment(),notices);
const {docs,queries,lists}=build(0);
assert.equal(new Set(lists.flat()).size,1024);
for(const d of docs.concat(queries))close(sum(d.map(x=>x*x)),1);
// Independent exhaustive search in squared Euclidean distance on the unit sphere.
let current=0;
queries.forEach((q,j)=>{
  const distances=docs.map(d=>d.reduce((s,x,i)=>s+(x-q[i])**2,0));
  if(distances.indexOf(Math.min(...distances))===2*j+1)current++;
});
assert.equal(current,9);
let measured=0;
for(const [m,k,scans,ann,hit,old,gain,loss] of summarise(notices)){
  const r=result(m,k,5);
  close(r.scans,scans);close(r.ann,ann);close(r.gold,hit);close(r.old,old);
  close(result(32,k,5).gold+gain-loss,hit);
  if(m===32){close(ann,1);close(scans,1024)}
  const cell='<th scope="row">'+m+'</th><td>'+k+'</td><td>'+scans.toFixed(2)+'</td>';
  if(html.includes(cell)){
    measured++;
    assert.ok(html.includes(cell+[ann,hit,old].map(x=>'<td>'+(100*x).toFixed(2)+'%</td>').join('')));
  }
}
assert.equal(measured,7);
const {grounded,guess}=support(.85,.8,.9,.5);
close(grounded,.612);close(grounded+guess,.772);
for(const mode of ['stale','retry','ok']){
  const steps=actions(mode);
  assert.equal(steps.filter(a=>a[0]==='Commit').length,mode==='stale'?0:1);
  assert.equal(steps.at(-1)[0],mode==='stale'?'Stop':'Return');
}
for(const a of ['read','copy'])for(const b of ['read','copy'])for(const id of ['17','18']){
  assert.equal(gates(a,b,id).every(Boolean),id==='17'&&(b==='read'||a==='copy'));
}
close(1-choose(8,3)/choose(10,3),8/15);
close(signTest(6,0),.03125);close(signTest(26,20),.46139118,1e-8);close(signTest(0,0),1);
for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){
  const [a,b]=rates(i,j).map(logit);
  close((a+b)/2,i);close((a-b)/2,j);
}
close(calibrate(1,4).ece,.12);close(calibrate(1,1).ece,0);
for(const g of [1,2,4])close(calibrate(1,g).brier,.183);
for(let i=0;i<=100;i++){
  const c=i/100,choice=report(1-c,c);
  close(choice.loss,sum([.1,.4,.6,.9].map(p=>Math.min(c,1-p)))/4);
}
assert.equal(report(1,.2).risk,null);
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',30],['data-figure=',21],['<li id="ref-',34]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
console.log('Reasoning, retrieval and agents passed.',count,'numerical checks, 90 retrieval settings, state transitions and chapter structure agree.');
