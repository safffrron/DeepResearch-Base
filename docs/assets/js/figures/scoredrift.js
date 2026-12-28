import { num,arrow,color } from '../kit.js';
import { centred,exhibit,seq } from '../waymarks.js';
import { plot,spot,stroke,scaled } from '../press.js';
import { angle,oracle,degrees } from '../diffusion.js';
export default function(fig) {
  exhibit(fig,246,(c,w,h,[t,u])=>{
    const f=z=>oracle(z,angle(t)), r=f(u/100), {x,y,trace}=plot(c,w,h-70,[-4,4,0,.6],'−4','4');
    trace(v=>f(v).density,'one');
    stroke(c,[x(u/100),y(0)],[x(u/100),y(r.density)],'ink-3',1,true);
    spot(c,x(u/100),y(r.density),'two',5);
    const n=w<420?11:19;
    for(const z of seq(n,i=>-4+8*i/(n-1))){
      const length=.4*(w-52)/n*Math.tanh(f(z).score);
      arrow(c,[x(z),201],[x(z)+length,201],color('one'),{width:1.5,head:5});
    }
    centred(c,'Direction of the score',w/2,232);
    return 'At <b>x = '+num(u/100)+'</b> the score is <b>'+num(r.score,3)+'</b>. Conditional mean of the clean tip <b>'+num(r.clean,3)+'</b>.';
  },{format:[degrees,scaled]});
}
