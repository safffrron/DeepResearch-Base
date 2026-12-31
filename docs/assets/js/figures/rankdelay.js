import {exhibit} from '../waymarks.js';
import {label,series,ruleLine,pin,handle,setRange,tile} from '../explore.js';

export function critical(delay,group){
  const ranks=series(8,i=>[30,i===7?60+delay:60,90,120]);
  const service=group===8?32:30,epochs=[];
  let t=0;
  for(let j=0;j<4;j++){
    const ready=Math.max(...ranks.map(r=>r[j]));
    const start=Math.max(ready,t);
    t=start+service;
    epochs.push({ready,start,finish:t});
  }
  return {ranks,epochs,finish:t,tail:t-120};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,349,(c,w,h,[delay],[which])=>{
    const {ranks,epochs,finish,tail}=critical(delay,+which),m=w/2,X=t=>33+(w-52)*t/230;
    label(c,'Bucket readiness   ·   eight ranks',m,14);
    ruleLine(c,[X(120),33],[X(120),294],'four',1,true);
    const colors=['one','two','three','ink-2'];
    ranks.forEach((row,i)=>{
      const y=44+21*i;
      label(c,'R'+i,15,y,'ink-2',10);
      ruleLine(c,[X(0),y],[X(120),y],'ink-3',.65);
      row.forEach((t,j)=>pin(c,X(t),y,colors[j],4));
    });
    drag(c,[X(60+delay),191],'two',u=>setRange(fig,0,230*(u-33)/(w-52)-60));
    label(c,'One communication queue',m,224);
    epochs.forEach(({start,finish},j)=>{
      const a=X(start),b=X(finish);
      tile(c,a,245,b-a-1,32,colors[j],.24);
      label(c,j+1,(a+b)/2,261,colors[j]);
    });
    for(const v of [0,60,120,180])label(c,v,X(v),294,'ink-2',10);
    label(c,'Finish '+finish+' ms   ·   exposed '+tail+' ms',m,326,'ink-strong',14);
    return 'Bucket two starts at <b>'+epochs[1].start+' ms</b>. Finishes '+epochs.map(r=>r.finish).join(', ')+' ms. Tail increased by '+(finish-critical(0,+which).finish)+' ms.';
  },{format:[v=>v+' ms'],action:i=>setRange(fig,0,i?48:0)});
}
