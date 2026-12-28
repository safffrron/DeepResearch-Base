import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { scaled,plot,spot } from '../press.js';
import { pdf } from '../diffusion.js';
export const variance=h=>1/(1-h/2);
export default function(fig) {
  exhibit(fig,192,(c,w,h,[a],[rule])=>{
    const dt=a/100,v=rule==='exact'?1:variance(dt);
    const {x,y,trace}=plot(c,w,h,[-5,5,0,.45],'−5','5');
    trace(u=>pdf(u,0,1),'one');trace(u=>pdf(u,0,v),'two');
    spot(c,x(0),y(pdf(0,0,v)),'two',4);
    return 'Long-run variance <b>'+num(v,3)+'</b>. Lag-one correlation <b>'+num(rule==='exact'?Math.exp(-dt):1-dt,3)+'</b>. The target variance is one.';
  },{format:[scaled]});
}
