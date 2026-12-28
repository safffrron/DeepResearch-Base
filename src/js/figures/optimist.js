import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,stroke} from '../press.js';
import {known} from '../decisions.js';
import {power,percent} from '../letters.js';
export const index=(t,n,m)=>m+Math.sqrt(2*Math.log(t)/n);
export default function(fig) {
  exhibit(fig,221,(c,w,h,[k,r,u])=>{
    const t=2**k,n=Math.max(1,Math.round((t-1)*r/100)),m=u/100;
    const {x,y,trace}=plot(c,w,h,[0,Math.log2(t-1),0,6],'1 trial',(t-1)+' trials');
    const f=v=>index(t,2**v,m);
    trace(f,'one');spot(c,x(Math.log2(n)),y(f(Math.log2(n))),'two',5);
    stroke(c,[x(0),y(known)],[x(Math.log2(t-1)),y(known)],'three',2);
    centred(c,'New index and known mean',w/2,10);
    return 'With <b>'+n+'</b> trials, bonus '+num(index(t,n,0),3)+', index <b>'+num(index(t,n,m),3)+'</b>. Choose '+(index(t,n,m)>known?'new':'old')+'.';
  },{format:[power,percent,percent]});
}
