import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
import {percent} from '../letters.js';
export function baseline(p,b){
  const mean=p*(1-p)*4,best=(1-p)*5+p;
  return {mean,best,value:1+4*p,variance:p*(1-p)*(best-b)**2};
}
export default function(fig) {
  exhibit(fig,205,(c,w,h,[k,t])=>{
    const p=k/100,b=t/100,v=baseline(p,b);
    const {x,y,trace}=plot(c,w,h,[0,6,0,4],'Baseline 0','6');
    const f=u=>baseline(p,u).variance;
    trace(f,'one');
    [[v.value,'three'],[v.best,'one'],[b,'two']].forEach(([u,ink])=>spot(c,x(u),y(f(u)),ink,4));
    centred(c,'Variance of the score estimate',w/2,11);
    return 'Mean gradient <b>'+num(v.mean,3)+'</b> for every baseline. State value '+num(v.value)+'. Minimum at '+num(v.best)+'. Chosen variance <b>'+num(v.variance,3)+'</b>.';
  },{format:[percent,scaled]});
}
