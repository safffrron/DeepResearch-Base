import {exhibit} from '../waymarks.js';
import {label,series,ruleLine,handle,setRange,tile} from '../explore.js';

import {capacity} from './shardmap.js';
export function liveSet(ahead,t){
  return series(8,i=>i).filter(i=>i-ahead<=t&&i>=t);
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,326,(c,w,h,[t,ahead],[group])=>{
    const m=w/2,u=32,d=(w-u-14)/8,live=liveSet(ahead,t);
    label(c,'Full layer copies   ·   eight compute slots',m,16,'ink-2',11);
    for(let i=0;i<8;i++){
      const y=43+i*24;
      label(c,'L'+(i+1),15,y+8,'ink-2',10);
      for(let j=0;j<8;j++){
        const on=liveSet(ahead,j).includes(i);
        tile(c,u+d*j,y,d-2,17,on?j===i?'one':'two':'ink-3',on?j===t?.99:.51:.08);
      }
    }
    const x=u+(t+.5)*d;
    ruleLine(c,[x,36],[x,241],'ink-strong',1.2);
    drag(c,[x,245],'three',p=>setRange(fig,0,(p-u)/d-.5));
    const now=capacity(+group,live.length).peak,peak=capacity(+group,1+ahead).peak;
    label(c,'Live   '+live.map(j=>'L'+(j+1)).join('  '),m,276);
    label(c,now+' GB now   ·   peak '+peak+' GB',m,304,peak>40?'four':'ink-strong',14);
    return 'Safe at this slot? <b>'+(now<=40?'Yes':'No')+'</b>. '+(peak>40?'An earlier or current slot exceeds the 40 GB cap.':(40-peak)+' GB worst-case headroom.');
  },{format:[v=>String(v+1),String],action:(i,[t])=>setRange(fig,0,i?0:(t+1)%8)});
}
