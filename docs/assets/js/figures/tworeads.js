import { num } from '../kit.js';
import { exhibit, mean, sign } from '../waymarks.js';
import { randomFrom } from '../maze.js';
import { series, label, ruleLine, pin, tag, handle, setRange } from '../explore.js';
import { prediction } from './longreader.js';
import { reader } from '../recall-reader.js';

const N=32;
export function evaluate(n,pos,clutter,two,seed){
  const rand=randomFrom('paired log '+n);
  const a=Math.round(pos*(n-1)/100),b=n-1-a;
  // Keep the physical positions and mask unused grey keys in the restricted condition.
  const pool=series(n,i=>i).filter(i=>i!==a&&i!==b);
  const chosen=clutter==='full'?pool:clutter==='thin'?series(14,i=>pool[Math.floor((i+.5)*pool.length/14)]):[];
  const keep=[a,b,...chosen], values=reader.rotary[seed][2];
  function trial(tokens,compact){
    const result=series(two?2:1,q=>{
      const t=compact?[tokens[a],tokens[b]]:tokens, indices=compact?[0,1]:keep;
      const w=prediction('rotary',q,t,seed).weights;
      const best=indices.reduce((i,j)=>w[j]>w[i]?j:i);
      // Renormalising surviving weights divides by a positive number, preserving the sign.
      const bit=Number(indices.reduce((s,i)=>s+w[i]*values[t[i]][0],0)>0);
      return {top:best===indices[q],bit,best};
    });
    const combine=x=>two?Number(x[0]===x[1]):x[0];
    const gold=combine([tokens[a]%2,tokens[b]%2]);
    const out=combine(result.map(r=>r.bit));
    return {top:result.every(q=>q.top),each:result.every((r,j)=>r.bit===tokens[keep[j]]%2),out,ok:out===gold,result};
  }
  const pairs=series(N,i=>{
    const t=series(n,()=>rand()<.5?4:5);
    t[a]=i%2;t[b]=2+((i>>1)&1);
    const other=t.slice();other[a]^=1;
    const x=trial(t,false),y=trial(other,false),u=trial(t,true),v=trial(other,true);
    return {top:(+x.top + +y.top)/2,acc:(+x.ok + +y.ok)/2,flip:x.out!==y.out,
      both:x.ok&&y.ok,all:x.each&&y.each,packed:u.ok&&v.ok,x,y};
  });
  const avg=k=>mean(pairs.map(p=>Number(p[k])));
  return {a,b,chosen,pairs,top:avg('top'),acc:avg('acc'),flip:avg('flip'),both:avg('both'),packed:avg('packed'),all:avg('all')};
}
const pct=x=>num(100*x,1)+'%';
export default function(fig){
  const drag=handle(fig);
  let last,key,which=0;
  exhibit(fig,337,(c,w,h,[k,pos],[facts,clutter])=>{
    const id=[k,pos,facts,clutter].join('/'), n=2**k, two=facts==='two';
    if(id!==key){last=series(5,s=>evaluate(n,pos,clutter,two,s));key=id;}
    const r=last[2],X=i=>12+(w-24)*(i+.5)/n;
    label(c,'Reader 3  ·  board '+(which+1),w/2,11);
    ruleLine(c,[12,65],[w-12,65]);
    for(const i of r.chosen)pin(c,X(i),65,'ink-3',1.3);
    for(const [j,i] of [r.a,r.b].entries()){
      const y=j?94:38,x=Math.max(19,Math.min(w-19,X(i)));
      sign(c,[(j?which&2:which&1)?1:-1,j?-1:1],x,y,15);
      pin(c,X(i),65,j?'two':'one',3.5);
      ruleLine(c,[x,y+(j?-12:12)],[X(i),65],j?'two':'one');
    }
    drag(c,[X(r.a),65],'one',u=>setRange(fig,1,100*((u-12)*n/(w-24)-.5)/(n-1)));
    const pair=r.pairs[which],fmt=a=>a.result.map(q=>q.bit?'→':'←').join('  ');
    label(c,'Reads  '+fmt(pair.x)+'      Flip blue  '+fmt(pair.y),w/2,128,'ink-strong');
    const fields=['top','acc','both','packed'];
    const col=(w-36)/4,mid=j=>33+col*(j+.5);
    ['Top','Right','Pair','Short'].forEach((s,j)=>label(c,s,mid(j),155,'ink-2',11));
    last.forEach((r,i)=>{
      const y=180+25*i;
      label(c,'#'+(i+1),17,y,'ink-2',11);
      fields.forEach((f,j)=>label(c,pct(r[f]),mid(j),y,r[f]===1?'three':r[f]<.7?'four':'ink-strong',11));
    });
    tag(c,'Gold answers  100%',w/2,312,176,'three',25);
    const avg=f=>pct(mean(last.map(r=>r[f])));
    return n+' positions · '+r.chosen.length+' grey keys · Mean over five runs. Top <b>'+avg('top')+'</b> · Right <b>'+avg('acc')+'</b> · Both versions <b>'+avg('both')+'</b> · Answer changed '+avg('flip')+' · Every required bit right on both '+avg('all')+'.';
  },{format:[k=>String(2**k),v=>v+'%'],action:()=>{which=(which+1)%N;}});
}
