import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,path} from '../press.js';
import {percent} from '../letters.js';
import {drift} from '../ledger.js';
export default function(fig){
  exhibit(fig,219,(c,w,h,[u,k,n])=>{
    const e=k/100,r=u/100,a=drift(e,0,n),b=drift(e,r,n);
    const {x,y}=plot(c,w,h,[0,n,0,Math.max(1,Math.ceil(a.loss))],'Start',String(n));
    for(const [v,ink] of [[a,'two'],[b,'one']]){
      let loss=0;
      path(c,v.path.map((p,i)=>{loss+=p;return [x(i),y(loss)];}),ink);
      spot(c,x(n),y(v.loss),ink);
    }
    centred(c,'Expected damaged labels so far',w/2,10);
    return 'No recovery '+num(a.loss,3)+'. With recovery <b>'+num(b.loss,3)+'</b>. Expected saving '+num(a.loss-b.loss,3)+'.';
  },{format:[percent,percent,String]});
}
