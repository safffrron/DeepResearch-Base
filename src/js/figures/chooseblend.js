import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
import {machine,solve} from '../decisions.js';
import {percent} from '../letters.js';
export function mixtures(p,g){
  const m=machine(),lo=solve(m,[0,0],g)[1],hi=solve(m,[0,1],g)[1];
  return [solve(m,[0,p],g)[1],(1-p)*lo+p*hi];
}
export default function(fig) {
  exhibit(fig,223,(c,w,h,[u,t])=>{
    const g=t/100,p=u/100,{x,y,trace}=plot(c,w,h,[0,1,0,3],'Never service','Always');
    for(const [i,ink] of [[1,'two'],[0,'one']]){
      const f=a=>(1-g)*mixtures(a,g)[i];
      trace(f,ink);spot(c,x(p),y(f(p)),ink,4);
    }
    centred(c,'Normalised return from Worn',w/2,10);
    const [step,once]=mixtures(p,g);
    return 'Unscaled values. Fresh toss <b>'+num(step,3)+'</b>. One toss for the whole run <b>'+num(once,3)+'</b>.';
  },{format:[percent,scaled]});
}
