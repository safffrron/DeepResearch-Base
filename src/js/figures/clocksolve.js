// Repeated-solve model from two actual PCG runs. The optional browser benchmark
// measures the toy problem directly and is deliberately separate from the cost model.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

const n=24,units=series(n,i=>10**(2*i/(n-1))),right=series(n,()=>1);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const mv=x=>units.map((u,i)=>u*(u*x[i]+.2*((i?units[i-1]*x[i-1]:0)+(i+1<n?units[i+1]*x[i+1]:0))));
const setup=()=>units.map(u=>u*u);

export function pcg(diagonal) {
  const apply=r=>diagonal?r.map((v,i)=>v/diagonal[i]):r;
  let x=right.map(()=>0),r=right.slice(),z=apply(r),d=z,rz=dot(r,z);
  const trace=[1];
  while(trace.length<=200){
    const ad=mv(d), step=rz/dot(d,ad);
    x=x.map((v,i)=>v+step*d[i]);
    r=r.map((v,i)=>v-step*ad[i]);
    const truth=mv(x).map((v,i)=>right[i]-v);
    trace.push(Math.sqrt(dot(truth,truth)/n));
    if(trace.at(-1)<1e-6)break;
    z=apply(r);
    const next=dot(r,z);
    d=z.map((v,i)=>v+next/rz*d[i]);rz=next;
  }
  return trace;
}
export const counts=[pcg(null),pcg(setup())].map(s=>s.length-1);

export function clock(jobs,build,extra) {
  const [a,b]=counts,saving=a-b*(1+extra);
  return {plain:jobs*a,scaled:build+jobs*b*(1+extra),first:saving>0?1+Math.floor(build/saving):null};
}
function measure(){
  for(let i=0;i<8;i++){pcg(null);pcg(setup())}
  const pass=withScale=>{
    const start=performance.now();
    for(let i=0;i<16;i++)pcg(withScale?setup():null);
    return (performance.now()-start)/16;
  };
  const times=[[],[]];
  for(let i=0;i<5;i++) for(const j of [i%2,1-i%2])times[j].push(pass(j));
  return times.map(t=>t.sort((a,b)=>a-b)[2]);
}
export default function(fig){
  const drag=handle(fig);
  let timing=null;
  exhibit(fig,320,(c,w,h,[jobs,build,extra])=>{
    const costs=j=>clock(j,build,extra/4),{plain,scaled,first}=costs(jobs);
    const top=Math.max(costs(12).plain,costs(12).scaled),X=t=>28+(w-49)*t/12,Y=v=>202-150*v/top;
    label(c,'Model time for a batch (ms)',w/2,16,'ink-strong',14);
    ruleLine(c,[X(0),Y(0)],[X(12),Y(0)]);ruleLine(c,[X(0),Y(0)],[X(0),Y(top)]);
    for(const j of [0,3,6,9,12])label(c,String(j),X(j),218,'ink-2',11);
    if(first&&first<=12)ruleLine(c,[X(first),48],[X(first),Y(0)],'three',1.4,true);
    for(const [key,ink] of [['plain','two'],['scaled','one']]){
      const path=series(13,j=>[X(j),Y(costs(j)[key])]);
      curve(c,path,ink,2);
      for(const p of path)pin(c,...p,ink,2.7);
    }
    ruleLine(c,[X(jobs),Y(plain)],[X(jobs),Y(scaled)],'ink-3',1.5,true);
    pin(c,X(jobs),Y(plain),'two',4);
    drag(c,[X(jobs),Y(scaled)],'one',x=>setRange(fig,0,(x-28)*12/(w-49)));
    label(c,'Right sides solved',w/2,239);
    tag(c,'CG   '+num(plain,0),w/2-57,269,109,'two');
    tag(c,'PCG   '+num(scaled,2),w/2+57,269,109,'one');
    label(c,first?'First PCG win at '+first+' solves':'No saving per solve',w/2,301,'ink-strong');
    return 'Measured iterations to the same fresh residual target, CG <b>'+counts[0]+'</b>, PCG <b>'+counts[1]+'</b>. Model totals include setup once. '+
      (timing?'Separate browser measurement per solve, including diagonal setup each time, CG '+num(timing[0],4)+' ms and PCG '+num(timing[1],4)+' ms.':'Time this browser to measure the small example separately.');
  },{format:[String,x=>x+' ms',x=>num(x/4,2)+' ms'],action:i=>{
    if(i===0)timing=measure();
    else setRange(fig,0,i===1?1:12);
  }});
}
