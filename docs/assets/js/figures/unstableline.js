import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,scaled,spot} from '../press.js';
import {percent} from '../letters.js';
export const factor=(p,a)=>1+a*(1.2*p-.4);
export default function(fig){
  exhibit(fig,220,(c,w,h,[p,a,n])=>{
    const f=factor(p/100,a/100),line=t=>Math.log10(f)*t;
    const {x,y,trace}=plot(c,w,h,[0,100,-4,7],'0 steps','100 steps');
    trace(line,'one');spot(c,x(n),y(line(n)),'two',4);
    centred(c,'Log₁₀ of the mean weight',w/2,12);
    return 'Mean multiplier <b>'+num(f,4)+'</b>. Starting at one, expected weight after '+n+' updates <b>'+num(f**n,4)+'</b>.';
  },{format:[percent,scaled,String]});
}
