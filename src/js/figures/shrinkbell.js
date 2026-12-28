import { num } from '../kit.js';
import { centred,exhibit } from '../waymarks.js';
import { plot,spot,stroke } from '../press.js';
import { pdf,end } from '../diffusion.js';
export const radius=n=>n===1?0:Math.cos(end/n)**n;
export default function(fig) {
  exhibit(fig,200,(c,w,h,[n])=>{
    const r=radius(n),lim=Math.max(.5,r===0 ? .5 : .44/r);
    const {x,y,trace}=plot(c,w,h,[-3,3,0,lim],'−3','3');
    trace(t=>pdf(t,0,1),'one');
    if(r===0){
      stroke(c,[x(0),y(0)],[x(0),y(lim)],'two',2);
      spot(c,x(0),y(lim),'two',4);
    } else trace(t=>pdf(t,0,r*r),'two');
    const explanation=n===1?'One point at zero':'After '+n+' steps';
    centred(c,explanation,w/2,10,'ink-2');
    return 'True standard deviation <b>1</b>. Deterministic sampler <b>'+num(r,4)+'</b>. Squared transport distance <b>'+num((1-r)**2,5)+'</b>.';
  });
}
