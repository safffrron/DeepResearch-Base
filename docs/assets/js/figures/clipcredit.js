import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {clipValue} from './oldpolicy.js';
import {plot,spot,scaled} from '../press.js';
import {percent} from '../letters.js';
export const surrogate=(p,e)=>.5*(clipValue(2*p,1,e)+clipValue(2-2*p,-1,e));
export default function(fig) {
  exhibit(fig,222,(c,w,h,[u,k])=>{
    const p=u/100,e=k/100,{x,y,trace}=plot(c,w,h,[0,1,-1,1],'P(A) = 0','P(A) = 1');
    trace(t=>2*t-1,'two');trace(t=>surrogate(t,e),'one');
    centred(c,'Surrogate to maximise',w/2,12);
    spot(c,x(p),y(surrogate(p,e)),'one',4);
    return 'Ratios '+num(2*p)+' and '+num(2-2*p)+'. Raw '+num(2*p-1)+', clipped <b>'+num(surrogate(p,e))+'</b>. Gain from moving farther right '+(2*p>1+e?'has flattened.':2*p===1+e?'changes here.':'is still positive.');
  },{format:[percent,scaled]});
}
