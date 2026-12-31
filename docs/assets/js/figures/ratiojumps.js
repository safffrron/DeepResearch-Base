import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,series,ruleLine,curve,pin,handle,setRange} from '../explore.js';

import {randomFrom} from '../maze.js';
export function running(data){
  const sorted=[];let sum=0;
  return data.map(([p,q],i)=>{
    const v=p/q;sum+=v;
    let l=0,u=i;
    while(l<u){const m=(l+u)>>1;if(sorted[m]<v)l=m+1;else u=m}
    sorted.splice(l,0,v);
    return {avg:sum/(i+1),med:(sorted[i>>1]+sorted[(i+1)>>1])/2,v,p,q};
  });
}
export default function(fig){
  let seed=1,stats,record;
  const next=()=>{
    const r=randomFrom('jump '+seed++);
    stats=running(series(2048,()=>[1-r(),1-r()]));
    record=stats.reduce((j,a,i)=>a.v>stats[j].v?i:j,0);
    fig.querySelector('.button').disabled=record===0;
  };
  next();
  const drag=handle(fig);
  exhibit(fig,286,(c,w,h,[n])=>{
    const all=stats.flatMap(a=>[a.med,a.avg]),lo=Math.log(Math.min(.6,...all)),hi=Math.log(Math.max(2,...all));
    const X=i=>18+(w-36)*i/2047,Y=t=>45+141*(hi-Math.log(t))/(hi-lo);
    const a=stats[n-1];
    label(c,'Mean   '+num(a.avg),w*.25,16,'two');
    label(c,'Median   '+num(a.med),w*.75,16,'one');
    ruleLine(c,[18,Y(1)],[w-18,Y(1)],'ink-3',1,true);
    label(c,'1',8,Y(1));
    for(const [key,ink] of [['med','one'],['avg','two']]){
      const pts=stats.map((s,i)=>[X(i),Y(s[key])]);
      c.globalAlpha=.21;curve(c,pts,ink,1.3);c.globalAlpha=1;
      curve(c,pts.slice(0,n),ink,1.7);pin(c,...pts[n-1],ink,4);
    }
    ruleLine(c,[X(n-1),37],[X(n-1),210]);
    drag(c,[X(n-1),210],'three',x=>setRange(fig,0,1+2047*(x-18)/(w-36)));
    label(c,'Draw '+n+'    ·    q = '+a.q.toPrecision(4),w/2,241);
    label(c,'Ratio   '+num(a.v,3),w/2,266);
    return 'Largest of 2,048 at draw <b>'+(record+1)+'</b>. The current observation contributes <b>'+num(a.v/n,4)+'</b> to the running mean.';
  },{action:i=>{if(i===2){next();setRange(fig,0,256)}else setRange(fig,0,record+i)}});
}
