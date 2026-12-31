import {exhibit} from '../waymarks.js';
import {label,ruleLine,handle,setRange,tile} from '../explore.js';

export function timeline(prep,kernel){
  const finish=10+kernel,next=Math.max(finish,10+prep);
  return {finish,next,gap:next-finish,elapsed:next+kernel};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,302,(c,w,h,[p],[speed])=>{
    const k=speed==='fast'?20:40,{finish,next,gap,elapsed}=timeline(p,k);
    const m=w/2,X=t=>19+(w-38)*t/180;
    label(c,'Synthetic timeline   ·   microseconds',m,16);
    const interval=(t,q,y,name,ink)=>{
      tile(c,X(t),y,X(t+q)-X(t),33,ink,.18);
      if(X(q)-X(0)>32)label(c,name,X(t+q/2),y+16,ink);
    };
    label(c,'Host prepares the next input',m,48);
    interval(0,10,65,'','ink-2');interval(10,p,65,'Prep','two');
    label(c,'Device   ·   one stream',m,124);
    interval(10,k,144,'A','one');interval(next,k,144,'B','one');
    if(gap)interval(finish,gap,144,'Idle','four');
    for(const t of [10,10+p])ruleLine(c,[X(t),98],[X(t),144],'two',1.3,true);
    for(let t=0;t<=180;t+=60)label(c,t,X(t),198);
    ruleLine(c,[X(10),231],[X(130),231]);
    drag(c,[X(p+10),231],'two',u=>setRange(fig,0,180*(u-19)/(w-38)-10));
    label(c,'Prep '+p+' µs   ·   idle '+gap+' µs',m,271,'ink-strong');
    return 'Second launch ready at '+(10+p)+' µs. Device starts it at '+next+' µs. Finish <b>'+elapsed+' µs</b>.';
  },{format:[v=>v+' µs'],action:i=>setRange(fig,0,i?100:10)});
}
