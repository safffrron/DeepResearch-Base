import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,handle,setRange,tile} from '../explore.js';

export function pipeline(kind,slow){
  // F0,F1,B0,F2,B1,F3,B2,B3 on stage zero. Stage one can start
  // backward immediately once it finishes its own forward in 1F1B.
  const a=kind==='drain'?['F0','F1','F2','F3','B3','B2','B1','B0']:['F0','F1','B0','F2','B1','F3','B2','B3'];
  const b=kind==='drain'?a.slice():['F0','B0','F1','B1','F2','B2','F3','B3'];
  const lanes=[[],[]],peak=[0,0],live=[0,0],done=new Map();
  for(let n=0;n<16;n++){
    const ready=[a,b].map((seq,j)=>{
      const item=seq[lanes[j].length];
      if(!item)return null;
      const wait=item[0]==='F'?j?'0'+item:null:j?'1F'+item[1]:'1'+item;
      if(wait&&!done.has(wait))return null;
      const start=Math.max(lanes[j].at(-1)?.end||0,done.get(wait)||0);
      return {j,item,start,end:start+(j?slow:2)};
    }).filter(Boolean).sort((r,s)=>r.start-s.start)[0];
    const {j,item,end}=ready;
    done.set(j+item,end);lanes[j].push(ready);
    live[j]+=item[0]==='F'?1:-1;peak[j]=Math.max(peak[j],live[j]);
  }
  return {lanes,peak,time:lanes[0].at(-1).end};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,316,(c,w,h,[time,slow],[mode])=>{
    const p=pipeline(mode,slow),m=w/2,X=t=>16+(w-32)*t/48;
    label(c,'Forward in blue   ·   backward in amber',m,15,'ink-2',11);
    for(let j=0;j<2;j++){
      const y=56+101*j;
      label(c,'Stage '+j+'   ·   '+(j?slow:2)+' ms per operation',m,y-18);
      for(const {item,start,end} of p.lanes[j]){
        const ink=item[0]==='F'?'one':'two';
        tile(c,X(start),y,X(end)-X(start)-1,31,ink,.25);
        label(c,+item[1]+1,X((start+end)/2),y+15,ink,10);
      }
      const live=p.lanes[j].filter(e=>e.item[0]==='F'&&e.end<=time&&!p.lanes[j].some(b=>b.item==='B'+e.item[1]&&b.end<=time));
      for(let i=0;i<4;i++){
        const x=m+(i-1.5)*31;
        tag(c,live[i]?+live[i].item[1]+1:'·',x,y+54,25,live[i]?i<2?'three':'four':'ink-3',23);
      }
    }
    for(const y of [56,157])ruleLine(c,[X(time),y-3],[X(time),y+34],'ink-strong',1);
    ruleLine(c,[16,252],[w-16,252]);
    drag(c,[X(time),252],'ink-strong',u=>setRange(fig,0,48*(u-16)/(w-32)));
    label(c,'At '+time+' ms   ·   finish '+p.time+' ms',m,292,'ink-strong');
    return 'Peak saved microbatches by stage <b>'+p.peak.join(' and ')+'</b>. '+(Math.max(...p.peak)>2?'Exceeds the two-slot budget.':'Fits two slots on each stage.');
  },{format:[v=>v+' ms',v=>v+' ms']});
}
