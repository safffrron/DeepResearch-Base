import {color,num} from '../kit.js';
import {exhibit,centred,seq} from '../waymarks.js';
import {bar,scaled} from '../press.js';
import {sum} from '../letters.js';
export function loads(k,cap) {
  const picked=[k,...seq(3,i=>Math.floor((32-k+2-i)/3))];
  const limit=Math.ceil(cap*8);
  return {picked,limit,excess:sum(picked.map(n=>Math.max(0,n-limit)))};
}
export default function(fig) {
  exhibit(fig,248,(c,w,h,[k,f])=>{
    const {picked,limit,excess}=loads(k,f/100);
    picked.forEach((v,i)=>{
      const x0=w*(i+.5)/4, r=Math.min(6,w/48);
      centred(c,'E'+(i+1),x0,14);
      for(let j=0;j<Math.max(v,limit);j++){
        c.fillStyle=color(j>=v?'panel-2':j>=limit?'two':'one');
        c.fillRect(x0+(j%4-2)*2*r,151-Math.floor(j/4)*16,1.7*r,12);
      }
      centred(c,String(v)+' / '+limit,x0,182,'ink-2');
    });
    bar(c,w,220,'Overflow',excess/32,String(excess)+'/32','two');
    return 'Each expert has <b>'+limit+' places</b>. Peak load <b>'+Math.max(...picked)+'</b>, unused slots '+(4*limit-32+excess)+'. '+excess+' assignments need another plan.';
  },{format:[String,scaled]});
}
