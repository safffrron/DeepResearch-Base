import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {binaryKL,percent} from '../letters.js';
export default function(fig) {
  exhibit(fig,151,(c,w,h,[u,t])=>{
    const p=u/1000,q=t/100,d=binaryKL(.5,q);
    bar(c,w,25,'At rare',q,pct(q));
    bar(c,w,73,'Max KL',d/2,num(d,4),'two');
    bar(c,w,121,'Mean KL',p*d/2,num(p*d,4),'three');
    return 'The policy changes only where the old distribution places '+pct(p)+' of its mass. Mean divergence <b>'+num(p*d,5)+'</b> nats, maximum <b>'+num(d,5)+'</b>.';
  },{format:[v=>pct(v/1000),percent]});
}
