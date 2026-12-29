import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {plot,spot} from '../press.js';
import {percent} from '../letters.js';
import {queue} from '../efficient.js';
export default function(fig){
  exhibit(fig,199,(c,w,h,[d,s])=>{
    const {x,y,trace}=plot(c,w,h,[0,1,0,5],'0% load','100%');
    const a=queue(d/100,s);
    for(const key of ['mean','tail']){
      const ink=key==='mean'?'one':'two';
      trace(t=>Math.min(5,Math.log10(queue(Math.min(t,.999999),s)[key])),ink);
      spot(c,x(d/100),y(Math.log10(a[key])),ink,5);
    }
    return 'Vertical units log₁₀(ms). Mean <b>'+num(a.mean,1)+' ms</b>, p95 <b>'+num(a.tail,1)+' ms</b>. Mean requests in service or waiting '+num(a.number)+'.';
  },{format:[percent,String]});
}
