import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {pct,plot,spot,scaled} from '../press.js';
import {sigmoid,softplus,logit} from '../letters.js';
export default function(fig) {
  exhibit(fig,196,(c,w,h,[k,u])=>{
    const r=k/10,t=u/100,{x,y,trace}=plot(c,w,h,[-4,4,0,4.1],'Gap −4','Gap +4');
    const f=a=>softplus(a)-r*a;
    trace(f,'one');spot(c,x(t),y(f(t)),'two',5);
    if(k>0&&k<10)spot(c,x(logit(r)),y(f(logit(r))),'three',4);
    return 'Predicted preference <b>'+pct(sigmoid(t))+'</b>. Mean loss '+num(f(t),3)+' nats. '+(k>0&&k<10?'Best gap <b>'+num(logit(r),3)+'</b>.':'No finite best gap without a penalty.');
  },{format:[String,scaled]});
}
