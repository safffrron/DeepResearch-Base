import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,path,pct} from '../press.js';
import {percent} from '../letters.js';
import {exact} from '../ledger.js';
export default function(fig){
  exhibit(fig,212,(c,w,h,[t,k,n])=>{
    const q=k/100,{x,y}=plot(c,w,h,[1,16,0,1],'1 step','16');
    const prob=j=>exact(j,n,q).empty,r=exact(t,n,q);
    path(c,Array.from({length:16},(_,i)=>[x(i+1),y(prob(i+1))]));
    spot(c,x(t),y(r.empty),'two');
    centred(c,'Chance of no full match',w/2,11);
    return 'Mean matches '+num(r.expected,4)+'. Chance of none <b>'+(r.empty>0&&r.empty<.0005?'below 0.05%':r.empty<1&&r.empty>.9995?'above 99.95%':pct(r.empty))+'</b>. Weight of one complete match '+(r.keep<.0001?(1/r.keep).toExponential(2):num(1/r.keep,2))+'.';
  },{format:[String,percent,String]});
}
