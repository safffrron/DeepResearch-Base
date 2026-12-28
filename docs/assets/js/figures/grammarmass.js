import {exhibit,centred} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {percent} from '../letters.js';
import {nextAnswer} from '../counter.js';
export default function(fig) {
  exhibit(fig,247,(c,w,h,[p,a,b])=>{
    const v=nextAnswer(p/100,a/100,b/100);
    centred(c,'Mass of valid complete strings',w/2,14);
    bar(c,w,45,'Via A',p*a/10000,pct(p*a/10000));
    bar(c,w,81,'Via B',(100-p)*b/10000,pct((100-p)*b/10000),'two');
    centred(c,'Probability of starting with A',w/2,122);
    bar(c,w,157,'Masked',v.masked,pct(v.masked));
    bar(c,w,196,'Given valid',v.conditional,pct(v.conditional),'three');
    return 'Unconstrained validity <b>'+pct(v.accept)+'</b>. Both first tokens have legal continuations. Masking later can change their relative frequency among valid replies.';
  },{format:[percent,percent,percent]});
}
