import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,pct} from '../press.js';
import {percent} from '../letters.js';
import {drift} from '../ledger.js';
export default function(fig){
  exhibit(fig,214,(c,w,h,[k,n])=>{
    const e=k/100,r=drift(e,0,n),{x,y,trace}=plot(c,w,h,[0,100,0,1],'Start','Label 100');
    trace(t=>1-(1-e)**t);spot(c,x(n),y(r.bad),'two');
    centred(c,'Probability of a damaged label',w/2,11);
    return 'At position '+n+', damage chance <b>'+pct(r.bad)+'</b>. Expected total damaged '+num(r.loss,4)+' of '+n+'. First-order approximation '+num(e*n*(n+1)/2,2)+'.';
  },{format:[percent,String]});
}
