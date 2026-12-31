import {exhibit} from '../waymarks.js';
import {label,ruleLine,pointTo,handle,setRange,tile} from '../explore.js';

export function path(input,back){
  const join=Math.max(input,back),end=join+10;
  return {join,end};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,285,(c,w,h,[a],[mode])=>{
    const fast=mode==='fast',b=fast?80:100,{end,join}=path(a,b);
    const X=t=>16+(w-32)*t/140,m=w/2;
    label(c,'Synthetic dependency trace   ·   ms',m,15);
    const task=(name,y,d,ink)=>{
      label(c,name+'  '+d+' ms',m,y-18,ink);
      tile(c,X(0),y,X(d)-X(0),20,ink,.38);
      ruleLine(c,[X(d),y+21],[X(d),y+25],ink);
      ruleLine(c,[X(d),y+25],[X(140),y+25],ink);
      ruleLine(c,[X(140),y+25],[X(140),155],ink);
      pointTo(c,[X(140),155],[X(join),185],ink);
    };
    task('Backward',58,b,'one');
    label(c,'Input   '+a+' ms',m,95,'two');
    tile(c,X(0),109,X(a)-X(0),20,'two',.48);
    pointTo(c,[X(a),130],[X(join),185],'two');
    drag(c,[X(a),119],'two',u=>setRange(fig,0,140*(u-16)/(w-32)));
    tile(c,X(join),187,X(end)-X(join),23,'three',.84);
    label(c,'Both needed   ·   then 10 ms',m,233);
    label(c,'Finish '+end+' ms',m,262,'ink-strong',15);
    return 'Backward plus input '+(a+b)+' ms. Step <b>'+end+' ms</b>. Making input 20 ms faster would save '+(end-path(a-20,b).end)+' ms. Making backward 20 ms faster would save '+(end-path(a,b-20).end)+' ms.';
  },{format:[v=>v+' ms'],action:i=>setRange(fig,0,i?90:70)});
}
