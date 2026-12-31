// Run node tools/efficient/check.mjs from the repository root.
// Regenerate the CPU retrieval table with python tools/efficient/cache.py --export.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {grid,weights,groups,distortion,ste,packing,maskValues,sparseMask,csr,
  rank,spectrum,cache,pages,remove,pairs,span,roof,jobs,schedule,queue,
  speculate,advance,sum} from '../../src/js/efficient.js';
import {results} from '../../src/js/cache-results.js';
import {roundTo} from '../../src/js/scaling.js';
globalThis.matchMedia=()=>({matches:false});
const fig=key=>import(new URL('../../src/js/figures/'+key+'.js',import.meta.url));
const {transformed}=await fig('channelgain'),{reencode}=await fig('codeproduct');
const {timings}=await fig('hotpath'),{impulse}=await fig('decaystate');
const slug='systems/efficiency';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],
  ['data-about=',47],['data-figure=',34],['<li id="ref-',35]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
for(const [,id] of html.matchAll(/data-about="([^"]+)"/g))assert.ok(html.includes('<h2 id="'+id+'">'));
for(let i=1;i<=35;i++)assert.ok(html.includes('href="#ref-'+i+'"'));
let count=0;
function near(a,b,tol=1e-9){assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);count++;}
for(let b=2;b<=5;b++)for(const sym of [false,true]){
  const q=grid(b,sym);
  near(q.value(0),0);
  for(let k=q.min;k<=q.max;k++)near(q.code((k-q.z)*q.s),k);
  for(let v=-350;v<=350;v+=5){
    const neighbors=Array.from({length:q.max-q.min+1},(_,i)=>(q.min+i-q.z)*q.s);
    near(Math.abs(q.value(v/100)-v/100),Math.min(...neighbors.map(t=>Math.abs(t-v/100))));
  }
}
near(grid(3,false).code(1.25),3);
near(roundTo(-2.5,1),-2);near(Math.floor((2**31-1)/127**2),133144);
for(const k of [2,4,8,16]){
  const a=groups(k,7);
  near(a.scales.length,16/k);
  for(let i=0;i<16;i++)assert.ok(Math.abs(weights[i]-a.q[i])<=a.scales[Math.floor(i/k)]/2+1e-8);
}
near(distortion(.4,-.4,1),0);near(distortion(.4,.4,1),.64);
near(ste(.1,.2,24).at(-1),1.54);near(ste(2.5,.5,50).at(-1),2.5);
for(let j=0;j<=8;j++){
  const t=transformed(j);
  near(t.x[0]*t.w[0]+t.x[1]*t.w[1],9);
  if(j===0||j===3)near(t.total,64/7);
}
near(packing(64,4,64).effective,4.25);near(packing(130,4,64).overhead,6);
for(let b=0;b<=255;b++)near((b&15)+16*(b>>4),b);
for(let a=0;a<=10;a++)for(let b=0;b<=10;b++)for(let step=1;step<=50;step++){
  const r=reencode(a,b,step);
  const dot=2+[3,6,1].reduce((s,x,i)=>s+(x-a)*([6,3,5][i]-b),0);
  near(r.acc,dot);
  const err=y=>Math.abs((y-8)*step/100-dot/8);
  near(err(r.code),Math.min(...Array.from({length:16},(_,i)=>err(i))));
}
near(reencode(2,4,5).code,6);
near(sparseMask(4,false).error,.075);near(sparseMask(4,true).error,.525);
// Independently enumerate masks to check both optima.
for(const local of [false,true])for(let k=1;k<=8;k++){
  let best=Infinity;
  for(let m=0;m<256;m++){
    const keep=maskValues.map((v,i)=>(m>>i)&1);
    if(local?sum(keep.slice(0,4))!==2||sum(keep.slice(4))!==2:sum(keep)!==k)continue;
    best=Math.min(best,sum(maskValues.map((v,i)=>keep[i]?0:v*v)));
  }
  near(sparseMask(k,local).error,best);
}
const a=csr(1024,1024,.25,2);near(a.indices+a.values,1576964);
for(let r=1;r<=8;r++){
  const t=rank(r);
  near(t.lost+sum(spectrum.slice(0,r).map(v=>v*v)),147.3125);
  near(t.error**2,t.lost);
}
near(rank(3).lost,14.3125);
near(cache(32,8,128,2,32768).seq,4*2**30);
near(Math.floor((5*2**30-7e9*4.25/8)/131072),12588);
for(let p=0;p<=96;p++)for(const k of [4,8,16,32,64]){
  const s=pages(5,12,p,k,true),d=pages(5,12,p,k,false);
  near(d.allocated-s.allocated,k*Math.floor(p/k));near(d.slack,s.slack);
  assert.ok(s.slack>=0&&s.slack<2*k);
}
near(pages(5,12,35,16,true).allocated,64);
for(const placement of results)for(const [i,data] of placement.entries()){
  const n=128*4**i;near(68*n,256*(17*n/64));
  for(const [k,[kept,top,right,changed]] of data.entries()){
    assert.ok(kept>=top&&kept<=2048&&top>=0&&right>=0&&right<=2048);
    const diff=right-data[0][2];
    assert.ok(changed>=Math.abs(diff)&&(changed+diff)%2===0);
    if(k!==1)near(kept,2048);
    if(k===0)near(changed,0);
  }
}
near(results[0][2][2][2]-results[0][2][1][2],625);
near(results[1][2][1][2]-results[1][2][2][2],59);
near(results[0][2][2][3],35);
for(let m=0;m<100;m++)for(const u of [-1,.1,1])for(const v of [-1,.1,1]){
  const t=remove(m/100,u,v);assert.ok(t.error<=t.bound+1e-10);
  if(u*v===-1)near(t.error,t.bound);
}
for(let n=1;n<=120;n++)for(let w=1;w<=130;w++){
  let total=0;for(let i=1;i<=n;i++)total+=Math.min(i,w);
  near(pairs(n,w),total);
}
near(span(2048,128,16),2033);near(pairs(2048,128),254016);
near(impulse(.95,40,20,.1)[1][40],.95**39*.1);
near(impulse(.95,40,41,.1)[1][40],.95**40);
const model=roof(1,8192,800,100);
near(model.kv,2**30);near(model.flops,18294967296);near(model.ms,5.71717728);
for(let b=1;b<=128;b++){
  const t=roof(b,256,800,100);assert.equal(t.compute>t.memory,b>=45);
}
for(const k of [1,2,3,4])for(const continuous of [false,true]){
  const s=schedule(k,continuous),occupied=new Set();
  jobs.forEach((length,i)=>{
    near(s.end[i]-s.start[i],length);
    for(let t=s.start[i];t<s.end[i];t++){
      const slot=t+':'+s.lane[i];assert.ok(!occupied.has(slot));occupied.add(slot);
    }
  });
  near(occupied.size,sum(jobs));
  if(k===2)near(s.time,continuous?11:18);
}
near(queue(.8,10).mean,50);near(queue(.99,10).mean,1000);
for(let i=0;i<=10;i++)for(let j=0;j<=10-i;j++)for(let m=0;m<=10;m++)for(let n=0;n<=10-m;n++){
  const p=[i,j,10-i-j].map(x=>x/10),q=[m,n,10-m-n].map(x=>x/10);
  const {alpha,correction,shared}=speculate(p,q);
  near(alpha,1-sum(p.map((v,t)=>Math.abs(v-q[t])))/2);
  for(let t=0;t<3;t++)near(shared[t]+(1-alpha)*(correction?.[t]??0),p[t]);
}
near(advance(.8,4),3.3616);near(advance(1,4),5);near(advance(0,4),1);
for(const data of timings)for(const [lo,mid,hi] of data)assert.ok(lo>0&&lo<=mid&&mid<=hi);
near(timings[0][1][1],2244.17);near(timings[1][3][1],44.74);
console.log('Efficiency passed',count,'numerical comparisons, structure and all 34 figure imports.');
