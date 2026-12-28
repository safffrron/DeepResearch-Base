import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {softmax,kl,printable} from '../letters.js';
export default function(fig) {
  exhibit(fig,282,(c,w,h,[t],[mode])=>{
    const T=t/10,a=softmax([4,2,-1],T),b=softmax([3,-1,1],T);
    const target=mode==='soft'?a:[1,0,0];
    for(const [i,data] of [target,b].entries()){
      const y=135*i;
      centred(c,i?'Student':'Teaching target',w/2,15+y);
      data.forEach((p,k)=>bar(c,w,y+49+31*k,['Right','Left','Unsure'][k],p,pct(p),i?'two':'one'));
    }
    return 'Target-to-student KL <b>'+num(kl(target,b),4)+'</b> nats. Gradient on the “left” student logit for the unscaled cross-entropy <b>'+num((b[1]-target[1])/T,4)+'</b>.';
  },{format:[printable]});
}
