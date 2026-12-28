// From the project root, run node tools/language/check.mjs. No browser needed.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {recall,reader} from '../../src/js/recall-reader.js';
globalThis.matchMedia=()=>({matches:false});
const fig=name=>import(new URL('../../src/js/figures/'+name+'.js', import.meta.url));
const {sum,avg,softmax,softplus,sigmoid,logit,kl}=await import('../../src/js/letters.js');
const {allocate}=await fig('tokenbudget'), {loads}=await fig('shopgate');
const {leak}=await fig('logmix'),{dot}=await fig('rotationgap');
const {batch,prediction}=await fig('longreader'),{costs,labels}=await fig('turnlabels');
const {optimum}=await fig('titlereward'),{clipValue}=await fig('oldpolicy');
const {preference}=await fig('pairshift'),{select}=await fig('toohelpful');
const {shares}=await fig('groupweight'),{signal}=await fig('groupwins');
const {passed}=await fig('cheaptest'),{project}=await fig('pentagonbits');
const {sparse,target}=await fig('fewfeatures');
let checks=0;
function close(a,b,tol=1e-9) {
  assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
  checks++;
}
const deriv=(f,x)=>(f(x+1e-5)-f(x-1e-5))/2e-5;
for(const a of [.15,.34,.45])for(const b of [.15,.28,.45])for(let k=0;k<=12;k++) {
  const C=2**k,{best,loss}=allocate(C,a,b);
  close(a*best**-a,b*(C/best)**-b);
  close(deriv(x=>loss(Math.exp(x)),Math.log(best)),0);
  for(const m of [-5,-4,0,4,6])assert.ok(loss(best*2**m)>=loss(best));
}
close(leak(4,.8),.992);
for(let i=0;i<=32;i++)for(let a=50;a<=200;a+=5) {
  const {picked,limit,excess}=loads(i,a/100);
  close(sum(picked),32);
  close(sum(picked.map(x=>Math.min(x,limit)))+excess,32);
}
for(let j=0;j<8;j++)for(const s of [1,2,4,8,16])close(dot(16*s,j,s),dot(16,j));
assert.equal(recall.length,15);
for(const rows of Object.values(reader)){
  assert.equal(rows.length,5);
  for(const entry of rows)assert.equal(entry.flat(2).length,134);
}
const slug='modelling/language-models';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [n,method,runs] of recall) {
  assert.equal(runs.length,5);
  const mean=i=>avg(runs.map(r=>r[i]));
  for(const a of runs){
    close(1-a[0]-a[8]+a[1],a[9]);
    for(const p of a)assert.ok(Number.isFinite(p)&&p>=0);
    if(method!=='rotary'||n<=32)close(a[1],1);
    if(n===16&&method==='rotary')assert.deepEqual(runs,recall[2][2]);
  }
  if(method==='rotary'){
    const row=[0,1,2].map(i=>'<td>'+(100*mean(i)).toFixed(2)+'%</td>').join('');
    assert.ok(html.includes('<th scope="row">'+n+'</th>'+row+'<td>'+mean(3).toFixed(5)+'</td>'));
  }
}
for(const n of [16,32,64,128,256])for(const pos of [0,16,127,252,254,255])for(let seed=0;seed<5;seed++){
  const {tokens,i,j}=batch(n,pos,14,false),twin=batch(n,pos,14,true).tokens;
  assert.ok(i!==j&&tokens[i]===1&&twin[i]===0&&tokens[j]===2);
  close(tokens.filter((x,k)=>x!==twin[k]).length,1);
  for(const method of ['plain','rotary','rescale'])for(const x of [tokens,twin]){
    const pred=prediction(method,0,x,seed);
    close(sum(pred.weights),1);
    assert.ok(pred.p>0&&pred.p<1);
    if(method==='plain')close(pred.p,prediction(method,0,x.slice().reverse(),seed).p);
    if(n===16&&method==='rotary')close(pred.p,prediction('rescale',0,x,seed).p);
  }
}
for(const [method,seed,p,q] of [['rotary',3,.1775038,.0512414],['rescale',3,.9921659,.0056485],['rotary',0,.683454,.3735693]]){
  for(const flip of [false,true])close(prediction(method,0,batch(256,0,14,flip).tokens,seed).p,flip?q:p,1e-6);
}
for(const t of [.5,1,2,6])for(const q of [softmax([4,2,-1],t),[1,0,0]]) {
  const p=softmax([3,-1,1],t);
  close(deriv(u=>kl(q,softmax([3,u,1],t)),-1),(p[1]-q[1])/t);
}
close(sum(costs.filter((_,i)=>labels('right')[i])),.75);
close(sum(costs.filter((_,i)=>labels('late')[i])),.05);
close(labels('all').filter(Boolean).length,8);
for(let i=1;i<10;i++)close(deriv(g=>softplus(g)-i*g/10,logit(i/10)),0);
for(const beta of [.05,.25,.5,2.5])for(const r of [.01,.15,.5,.98]){
  const {p,q,div,score}=optimum(beta,r);
  close(sum(q),1);
  close(score-beta*div,beta*Math.log(p[0]*Math.exp(1/beta)+p[1]*Math.exp(.4/beta)+p[2]));
}
for(const a of [-2,2])for(let i=0;i<=200;i++){
  const u=i/100;
  close(clipValue(u,a,.2),a*(a<0?Math.max(.8,u):Math.min(1.2,u)));
}
for(const s of [.01,.4,.8,.99]) {
  const {q,gap,loss}=preference(s,.8,1);
  close(sum(q),1);close(sigmoid(gap),8/11);close(loss,Math.log(11/8));
}
for(const p of [0,.01,.2,.5,.8,.99,1]){
  for(const g of [2,3,4,8]){
    let mixed=0,moment=0;
    for(let mask=0;mask<2**g;mask++){
      const k=mask.toString(2).split('1').length-1,prob=p**k*(1-p)**(g-k);
      if(k>0&&k<g)mixed+=prob;
      moment+=prob*Math.sqrt(k*(g-k))/g;
    }
    close(mixed,signal(p,g));
    if(g===4)close(moment,p*(1-p)*(Math.sqrt(3)*((1-p)**2+p*p)+3*p*(1-p)));
  }
  let prev=0;
  for(let k=0;k<=10;k++){
    const s=select(2**k,p);
    close(s.exact+s.top+s.low,1);
    assert.ok(s.proxy>=prev-1e-12);
    prev=s.proxy;
  }
}
const trials=Array.from({length:40},(_,i)=>select(i+1,.02).exact);
assert.equal(trials.indexOf(Math.max(...trials))+1,6);
for(const mode of ['sequence','token']){
  const {each,other}=shares(8,64,mode);
  close(8*each+64*other,1);
  close(each/other,mode==='token'?1:8);
}
close(passed(.01,.95,.02).precision,950/2930);
assert.deepEqual(project([1,0,0,0,0],.4).on,[true,false,false,false,false]);
assert.deepEqual(project([1,0,1,0,0],.4).on,[false,true,false,false,false]);
for(const x of project([1,1,1,1,1],.4).v)close(x,0);
for(let i=0;i<=100;i++){
  const t=i/100;
  const {total}=sparse(t,'count');
  close(total,sum(target.map(x=>Math.min(x*x/2,t))));
  const result=sparse(t,'l1');
  result.v.forEach((v,j)=>close(target[j]-v,Math.min(target[j],t)));
}
for(const [tag,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',25],['data-figure=',18],['<li id="ref-',28]])assert.equal(html.split(tag).length-1,n);
const topics=Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]);
assert.deepEqual(topics,outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
console.log('Language models passed.',checks,'numerical checks, trained readers, measured results and chapter structure agree.');
