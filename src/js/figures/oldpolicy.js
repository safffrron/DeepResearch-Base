import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {plot,spot,scaled,stroke} from '../press.js';
export const clipValue=(r,a,e)=>Math.min(r*a,Math.min(1+e,Math.max(1-e,r))*a);
export default function(fig) {
  exhibit(fig,207,(c,w,h,[t,k],[sign])=>{
    const r=t/100,e=k/100,a=+sign;
    const {x,y,trace}=plot(c,w,h,[0,2,a>0?0:-2,a>0?2:0],'Ratio 0','Ratio 2');
    for(const v of [1-e,1+e])stroke(c,[x(v),y(0)],[x(v),y(2*a)],'ink-3',1,true);
    trace(v=>a*v,'two');trace(v=>clipValue(v,a,e),'one');
    const u=clipValue(r,a,e);
    spot(c,x(r),y(u),'one',5);
    return 'Raw term <b>'+num(a*r)+'</b>. PPO term <b>'+num(u)+'</b>. '+(Math.abs(r-1-a*e)<1e-9?'At the kink.':a*r>a+e?'This term is flat.':'Slope with respect to the ratio '+(a===1?'+1':'−1')+'.');
  },{format:[scaled,scaled]});
}
