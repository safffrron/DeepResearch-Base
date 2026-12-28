import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot} from '../press.js';
import {percent} from '../letters.js';
import {drift} from '../ledger.js';
export function collection(good,mix,n){
  const d=drift((1-good)*(1-mix),mix,n);
  return {queries:d.loss-d.bad,learner:(1-mix)*n};
}
export default function(fig){
  exhibit(fig,164,(c,w,h,[k,t,n])=>{
    const good=k/100,b=t/100,r=collection(good,b,n),{x,y,trace}=plot(c,w,h,[0,1,0,n],'Learner only','Expert only');
    trace(v=>collection(good,v,n).queries);spot(c,x(b),y(r.queries),'two');
    centred(c,'Recovery labels per run',w/2,11);
    return 'Expert labels requested '+n+'. Expected off-track labels <b>'+num(r.queries,3)+'</b>. Learner actions actually executed '+num(r.learner,2)+'.';
  },{format:[percent,percent,String]});
}
