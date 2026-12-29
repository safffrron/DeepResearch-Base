import { exhibit } from '../waymarks.js';
import { label, series, ruleLine, pin, tile, handle, setRange } from '../explore.js';

export function timeline(origin,h,delay){
  return series(10,i=>{
    const day=origin-10+i,finish=day+h,ready=finish+delay;
    return {day,finish,ready,status:finish>origin?'overlap':ready>origin?'late':'usable'};
  });
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,350,(c,w,h,[T,horizon,delay],[version])=>{
    const x=t=>14+(w-28)*(t-1)/32;
    label(c,'Issue forecast at end of day '+T,w/2,14);
    const data=timeline(T,horizon,delay);
    tile(c,x(T),41,x(T+horizon)-x(T),216,'one',.10);
    ruleLine(c,[x(T),34],[x(T),263],'one',1.6,true);
    for(const [i,{day,finish,ready,status}] of data.entries()){
      const y=62+i*19,ink={overlap:'four',late:'two',usable:'three'}[status];
      ruleLine(c,[x(day),y],[x(finish),y],ink,3);
      if(delay)ruleLine(c,[x(finish),y],[x(ready),y],ink,1.4,true);
      pin(c,x(day),y,ink,3.5);pin(c,x(ready),y,ink,3.5);
    }
    drag(c,[x(T),38],'one',u=>setRange(fig,0,Math.round(1+(u-14)*32/(w-28))));
    for(let day=1;day<=33;day+=4)label(c,day,x(day),274);
    label(c,'Feature from day '+(version==='fresh'?T:T-2),w/2,305);
    label(c,'Released on day '+(version==='fresh'?T+2:T),w/2,328,version==='fresh'?'four':'three');
    const count=k=>data.filter(a=>a.status===k).length;
    return 'Overlapping '+count('overlap')+', unpublished '+count('late')+', usable <b>'+count('usable')+' / 10</b>. '+
      'Last legal origin '+(T-horizon-delay)+'. '+(version==='fresh'?'Feature leaks two days of future information.':'Feature available at issue time.');
  });
}
