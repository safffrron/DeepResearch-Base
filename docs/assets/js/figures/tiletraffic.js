import {exhibit} from '../waymarks.js';
import {label,series,tag,pointTo,setRange} from '../explore.js';

export function scan(pitch,steps){
  const sets=series(8,()=>[]),log=[];
  for(let j=0;j<steps;j++){
    const i=j%12,t=i%3,r=Math.floor(i/3),line=34*t+pitch*r,s=line%8;
    const name='ABC'[t]+r,bin=sets[s],idx=bin.indexOf(name);
    if(idx>=0)bin.splice(idx,1);
    bin.unshift(name);
    const out=bin.length>2?bin.pop():'';
    log.push({name,s,line,out,hit:idx>=0});
  }
  return {sets,log};
}
export default function(fig){
  exhibit(fig,346,(c,w,h,[k],[pitch])=>{
    const {sets,log}=scan(+pitch,k),last=log.at(-1),m=w/2;
    const gap=Math.min(55,(w-20)/4),slot=Math.min(62,(w-12)/8);
    label(c,'Twelve row fragments   ·   pass '+(k>12?2:1),m,14);
    for(let t=0;t<3;t++)for(let i=0;i<4;i++){
      const name='ABC'[t]+i,here=last.name===name;
      tag(c,name,m+(i-1.5)*gap,46+29*t,gap-4,here?'two':sets.some(a=>a.includes(name))?'one':'ink-3',23);
    }
    const x=s=>m+(s-3.5)*slot;
    label(c,'Line '+last.line+'   mod 8   →   set '+last.s,m,140,'two');
    pointTo(c,[m,155],[x(last.s),189],'two',1.6);
    sets.forEach((bin,j)=>{
      label(c,j,x(j),200,last.s===j?'two':'ink-2');
      for(const k of [0,1]){
        const v=bin[k],ink=!v?'ink-3':v===last.name?'two':'one';
        tag(c,v||'·',x(j),228+31*k,slot-3,ink,27);
      }
    });
    label(c,'Most recent above   ·   older below',m,291);
    const result=last.hit?'hit':last.out?'evict '+last.out:'cold fill';
    label(c,last.name+'   →   '+result,m,320,last.hit?'three':last.out?'four':'ink-strong',14);
    const second=log.slice(12);
    return 'Pass one '+Math.min(k,12)+' cold misses. Pass two <b>'+second.filter(a=>!a.hit).length+' misses in '+second.length+' accesses</b>. '+(last.out?'The victim is the least recently used entry of this set.':'');
  },{format:[String],action:(i,[n])=>setRange(fig,0,[Math.min(n+1,24),12,24,1][i])});
}
