import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled,plot,spot,pct} from '../press.js';
import {actor} from '../returns.js';
export default function(fig) {
  exhibit(fig,211,(c,w,h,[k])=>{
    const z=k/100,{v,p,d,grad}=actor(z),{x,y,trace}=plot(c,w,h,[-5,5,18,30],'Logit −5','Logit 5');
    trace(t=>actor(t).v[0],'one');spot(c,x(z),y(v[0]),'two',5);
    centred(c,'Value from Ready',w/2,11);
    return 'Service chance <b>'+pct(p)+'</b>. Discounted Worn occupancy '+pct(d[1])+'. Exact slope <b>'+num(grad,5)+'</b> per logit unit.';
  },{format:[scaled]});
}
