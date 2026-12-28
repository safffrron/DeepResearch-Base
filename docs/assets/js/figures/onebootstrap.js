import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
export const onestep=(p,v,a,terminal)=>p+a*(1+(terminal?0:.9*v)-p);
export default function(fig) {
  exhibit(fig,211,(c,w,h,[v,a],[mode])=>{
    const t=mode==='end',q=u=>onestep(5,u,a/100,t);
    const {x,y,trace}=plot(c,w,h,[0,20,0,20],'Next value 0','20');
    trace(q,'one');spot(c,x(v),y(q(v)),'two',5);
    centred(c,'Updated value',w/2,12);
    const target=t?1:1+.9*v;
    return 'Old estimate 5. Target <b>'+num(target)+'</b>. Error '+num(target-5)+'. New estimate <b>'+num(q(v),3)+'</b>.';
  },{format:[String,scaled]});
}
