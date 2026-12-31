import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,setRange,tile} from '../explore.js';

export function backend(split){
  const cache=new Set(),log=[];
  for(const n of [8,8,12,8]){
    const add=cache.has(n)?0:split?2:1;cache.add(n);
    log.push({n,add,total:cache.size*(split?2:1)});
  }
  return log;
}
export default function(fig){
  exhibit(fig,277,(c,w,h,[k],[style])=>{
    const split=style==='two',rows=backend(split),m=w/2;
    label(c,'Captured code for length '+rows[k-1].n,m,15);
    if(!split)tile(c,17,35,w-34,64,'one',.12);
    else ruleLine(c,[m,28],[m,107],'four',1.4,true);
    tag(c,'x + 1',w*.27,67,w*.3,'one');
    tag(c,'square',w*.73,67,w*.3,split?'two':'one');
    label(c,split?'Explicit graph break':'Single region',m,124,split?'four':'one');
    for(const [j,row] of rows.entries()){
      const x=w*(j+.5)/4,ink=j>=k?'ink-3':row.add?'one':'three';
      label(c,'n = '+row.n,x,167,ink);
      tag(c,j>=k?'·':row.add?'+'+row.add:'reuse',x,201,Math.min(85,w/4-6),ink);
      label(c,j>=k?'':row.total,x,239,ink,15);
    }
    return 'After '+k+' calls, <b>'+rows[k-1].total+' backend invocations</b>. '+(rows[k-1].add?k===1?'Initial capture.':'Shape guard misses the old specialisation.':'A matching specialisation is available.');
  },{format:[String],action:(i,[k])=>setRange(fig,0,i?1:Math.min(4,k+1))});
}
