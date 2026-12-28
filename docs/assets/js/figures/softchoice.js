import {exhibit} from '../waymarks.js';
import {num} from '../kit.js';
import {bar,pct,scaled} from '../press.js';
import {softmax,sum} from '../letters.js';
export function soft(t,k) {
  const q=[2,k,0],p=softmax(q,t),h=-sum(p.map(x=>x*Math.log(x))),v=sum(q.map((x,i)=>x*p[i]));
  return {p,h,v,value:v+t*h};
}
export default function(fig) {
  exhibit(fig,156,(c,w,h,[t,k])=>{
    const a=soft(t/100,k/100);
    a.p.forEach((u,i)=>bar(c,w,29+i*48,['Run','Service','Wait'][i],u,pct(u),['one','two','three'][i]));
    return 'Expected action value '+num(a.v,3)+'. Entropy '+num(a.h,3)+' nats. Regularised value <b>'+num(a.value,3)+'</b>.';
  },{format:[scaled,scaled]});
}
