import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot} from '../press.js';
import {percent} from '../letters.js';
export function identified(t,y){const lo=.6*(1-t);return [lo,lo+t,lo+t*y];}
export default function(fig){
  exhibit(fig,160,(c,w,h,[t,k])=>{
    const q=t/100,[a,b,v]=identified(q,k/100),x=r=>21+r*(w-42);
    centred(c,'Compatible policy values',w/2,19);
    stroke(c,[x(0),77],[x(1),77]);stroke(c,[x(a),77],[x(b),77],'one',6);
    spot(c,x(v),77,'two',5);
    centred(c,'Actual '+num(v,3),w/2,125);
    for(let i=0;i<=4;i++)centred(c,num(i/4,2),x(i/4),53,'ink-2',11);
    return 'Identified interval <b>['+num(a,3)+', '+num(b,3)+']</b>. Width '+num(q,3)+'. The old data never change.';
  },{format:[percent,percent]});
}
