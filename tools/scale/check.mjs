// node tools/scale/check.mjs. Add the output of workshop.py as a file
// argument to compare live PyTorch operator counts to the recorded table.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {decoder,step,footprint,add,quantise,accumulate,cost,gradients,ring,
        buckets,pipe,ramp,scaling,safeTime,waste,GiB} from '../../src/js/scaling.js';
globalThis.matchMedia=()=>({matches:false});
const fig=key=>import(new URL('../../src/js/figures/'+key+'.js',import.meta.url));
const {allocation}=await fig('wherebytes'),{split}=await fig('splitcost');
const {transpose}=await fig('stridegrid'),{valid}=await fig('scalewindow');
const {tuning}=await fig('warmshape'),{records}=await fig('savedstates');
const {state}=await fig('shardring');
let count=0;
function close(a,b,tol=1e-9){assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);count++;}
const slug='systems/training-at-scale';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',31],['data-figure=',21],['<li id="ref-',31]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
for(const [,id] of html.matchAll(/data-about="([^"]+)"/g))assert.ok(html.includes('<h2 id="'+id+'">'));
const d=decoder();close(d.total,234914816);close(d.dense+d.square,1811939328);close(d.dense+d.triangle,1610711040);
close(decoder(1024,16,7168).square,d.dense);close(decoder(1024,16,14335).triangle,d.dense);
close(allocation(4,2048,16)[1],8);close(allocation(4,2048,16)[2],.25);
const s=step(4,2048,400);close(s.rate,163840);close(s.mfu,.3710851743744);
assert.deepEqual(split(8,1),[[112,24.5],[38.5,24.5],[26.25,24.5],[14,36.75]]);
for(let i=0;i<16;i++)assert.equal(transpose(transpose(i)),i);
for(let a=1;a<=20;a++)for(let b=1;b<=20;b++)for(let n=2;n<=12;n++){
  let input=0,compute=0;
  for(let i=0;i<n;i++){input+=a;compute=Math.max(input,compute)+b;}
  close(cost(a,b,n).overlap,compute);
}
assert.deepEqual(tuning(40,4,20),[160,160,120]);
// Verify all positive finite binary16 numbers, transitions and halfway ties.
function fp16(code){
  const sign=code>>10,fraction=code%1024;
  return sign===0?fraction*2**-24:(1+fraction/1024)*2**(sign-15);
}
for(let i=0;i<31744;i++){
  const x=fp16(i);
  close(quantise(x,1),x,1e-20);
  if(i<31743)close(quantise((x+fp16(i+1))/2,1),fp16(i+i%2),1e-20);
}
for(const k of [0,2]){
  const p=k===2?8:24;
  for(let j=-126;j<=127;j++){
    const x=2**j;
    assert.equal(quantise(x, k),x);
    assert.equal(quantise(x+x*2**-p,k),x);
    assert.equal(quantise(x+x*2**(1-p),k),x+x*2**(1-p));
  }
}
assert.equal(quantise(65520,1),Infinity);
assert.deepEqual(Array.from({length:31},(_,i)=>i).filter(i=>valid(-30,4,i).ok),[6,7,8,9,10,11]);
const a=accumulate(1,2**-14,32);close(a.direct.at(-1),1);close(a.master.at(-1),.998046875);close(a.copy.at(-1),.998046875);
const table=html.match(/<thead><tr><th>Blocks per segment[\s\S]*?<\/table>/)[0];
const cells=Array.from(table.matchAll(/<tr><th scope="row">(.*?)<\/tr>/g),m=>m[0].split(/<[^>]+>/).filter(Boolean).map(t=>t==='Off'?0:+t.replace(',','')));
assert.deepEqual(cells,records.map(([k,n,b,...r])=>[k,n,b/1024,...r]));
for(const [g,n,b,c,m,k] of records){
  close(n,g?8/g:24);close(b,(g?8/g:8*9)*128*64*4);
  close(c,g?16:8);close(k,c);close(m,g?64:48);
}
if(process.argv[2]){
  const run=(await readFile(process.argv[2],'utf8')).split('\n').slice(2,7).map(s=>s.split(' ').map(Number));
  assert.deepEqual(run,records.map(a=>[...a,0]));
}
assert.deepEqual(gradients(1,1,3,5),{count:10,micro:-2.5,rank:-2.5625,correct:-3.2});
for(let a=1;a<=16;a++)for(let b=1;b<=16;b++)for(let c=1;c<=16;c++)for(let d=1;d<=16;d++){
  const g=gradients(a,b,c,d);
  const x=-2*(a+2*b)/g.count,y=-2*(3*c+4*d)/g.count;
  close((x+y)/2,g.correct);
}
for(let n=1;n<=32;n++){
  const {a}=state(2*(n-1),n);
  for(const row of a)for(let j=0;j<n;j++)close(row[j],n*(j+1)+n*n*(n-1)/2);
  close(ring(n,128,100,5).send,2*(n-1)*128/n);
  close(add(footprint(1,n,3)),16/n);
}
close(ring(8,GiB,100,5).ms,18.86048192);
for(let n=1;n<=32;n++)for(const latency of [.01,.1,.2,.5,1])for(const b of [1,8,12,24]){
  const {end,list}=buckets(n,latency,b);
  const r=12/n,t=latency+b/n;
  close(end,r+t+(n-1)*Math.max(r,t));
  assert.ok(list.every((a,j)=>a.start>=a.ready&&(!j||a.start>=list[j-1].end)));
}
for(let p=2;p<=8;p++)for(let m=1;m<=24;m++){
  const {rows,util,slots}=pipe(p,m);
  for(let j=0;j<p;j++){
    const row=rows[j];close(row.length/slots,util);
    assert.equal(new Set(row.map(r=>r.start)).size,2*m);
    for(const entry of row){
      const {index,forward,start}=entry;
      assert.ok(start>=0&&start<slots);
      const parent=forward?j-1:j+1;
      if(parent>=0&&parent<p)assert.ok(rows[parent].some(v=>v.index===index&&v.forward===forward&&v.start<start));
      if(!forward)assert.ok(row.some(a=>a.forward&&a.index===index&&a.start<start));
    }
  }
}
for(let i=1;i<=99;i++)for(let n=1;n<=60;n++){
  const x=ramp(i/100,true,n);close(x.weight+x.residual,n*i/100);
  assert.ok(Math.abs(x.residual)<=.500000001);
}
close(scaling(16,.04,.01).fixed,.14);
for(const c of [.25,.5,.75,1,2])for(const m of [60,300,480,1200]){
  const t=safeTime(c,m);close(waste(t,c,m),Math.sqrt(2*c/m));
}
console.log('Training at scale passed.',count,'numerical checks, FP16 ties, gradients, rings, pipeline schedules, saved storage and chapter structure agree.');
