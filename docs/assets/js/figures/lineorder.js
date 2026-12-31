import {exhibit} from '../waymarks.js';
import {label,tag,pointTo,ruleLine,setRange} from '../explore.js';

export function ownership(compact,n){
  const owners=['',''],events=[];
  for(let i=0;i<n;i++){
    const core=i%2?'B':'A',id=compact?0:i%2;
    const from=owners[id];owners[id]=core;
    events.push({core,from,id});
  }
  return {owners,events,transfers:events.filter(e=>e.from&&e.from!==e.core).length};
}

export default function(fig){
  exhibit(fig,307,(c,w,h,[n],[layout,order])=>{
    const shared=layout==='near',safe=order==='sync',m=w/2;
    const {owners,events,transfers}=ownership(shared,n);
    const gap=Math.min(58,(w-20)/6);
    label(c,'Two counters   ·   alternating stores',m,14);
    for(let i=0;i<6;i++){
      const x=m+(i-2.5)*gap,ev=events[i];
      tag(c,i%2?'B':'A',x,47,gap-6,!ev?'ink-3':ev.from&&ev.from!==ev.core?'four':'one',27);
    }
    for(const j of shared?[0]:[0,1]){
      const x=shared?m:w*(j?.75:.25);
      tag(c,(shared?'X Y':j?'Y':'X')+'   →   '+(owners[j]||'·'),x,94,Math.min(w*.43,118),owners[j]?'one':'ink-3');
    }
    label(c,transfers+' ownership changes',m,128,'ink-strong');
    ruleLine(c,[12,146],[w-12,146]);
    label(c,'Separate test   ·   publish a message',m,166);
    const x=w*.24,y=w*.76,g=Math.min(111,w*.42);
    for(const [u,a,b] of [[x,'data ← 7','flag ← 1'],[y,'flag → 1','data → ?']]){
      tag(c,a,u,205,g,'ink-2',27);tag(c,b,u,274,g,'ink-2',27);
      pointTo(c,[u,223],[u,255],'ink-2');
    }
    if(safe)pointTo(c,[x+g/2,261],[y-g/2,218],'three',2);
    else ruleLine(c,[x+g/2,261],[y-g/2,218],'four',1.4,true);
    return 'Ownership transfers after the first claims <b>'+transfers+'</b>. If the reader sees flag = 1, the C++ model '+(safe?'requires <b>data = 7</b>.':'allows <b>data = 0 or 7</b>.')+' The two examples use separate pairs of atomics.';
  },{format:[String],action:(i,[n])=>setRange(fig,0,i?0:Math.min(n+1,6))});
}
