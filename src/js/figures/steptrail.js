import { num } from '../kit.js';
import { centred,exhibit } from '../waymarks.js';
import { plot,spot,path,scaled } from '../press.js';
import { trajectory,end } from '../diffusion.js';
export default function(fig) {
  exhibit(fig,240,(c,w,h,[seed,k],[kind])=>{
    const calls=2**k, trail=trajectory(seed/100,calls,kind), ref=trajectory(seed/100,512,'heun');
    const limit=Math.max(3,...trail.map(p=>Math.ceil(Math.abs(p[1]))),...ref.map(p=>Math.ceil(Math.abs(p[1]))));
    const {x,y}=plot(c,w,h,[0,1,-limit,limit],'Noise','Data');
    const xy=([t,v])=>[x(1-t/end),y(v)];
    path(c,ref.map(xy),'ink-3',1.8);path(c,trail.map(xy),'one');
    trail.forEach(p=>spot(c,...xy(p),'one',calls<32?3:1.8));
    spot(c,...xy(trail.at(-1)),'two',4);
    centred(c,'Same initial draw',w/2,10);
    return '<b>'+calls+' calls</b> take '+(trail.length-1)+' steps. The final point is <b>'+num(trail.at(-1)[1],4)+'</b>. The fine reference ends at '+num(ref.at(-1)[1],4)+'.';
  },{format:[scaled,k=>String(2**k)]});
}
