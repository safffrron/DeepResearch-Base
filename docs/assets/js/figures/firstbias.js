import {exhibit} from '../waymarks.js';
import {bar,pct,scaled} from '../press.js';
import {sigmoid} from '../letters.js';
import {rates} from '../counter.js';
export default function(fig) {
  exhibit(fig,188,(c,w,h,[a,b])=>{
    const [first,last]=rates(a/100,b/100);
    const m=(first+last)/2;
    bar(c,w,25,'A first',first,pct(first));
    bar(c,w,68,'A last',last,pct(last),'two');
    bar(c,w,111,'Average',m,pct(m),'ink-3');
    bar(c,w,154,'No bias',sigmoid(a/100),pct(sigmoid(a/100)),'three');
    return 'With a common additive position effect, the mean of the two <b>log odds</b> recovers '+scaled(a)+'. The mean of the probabilities is '+pct(m)+'.';
  },{format:[scaled,scaled]});
}
