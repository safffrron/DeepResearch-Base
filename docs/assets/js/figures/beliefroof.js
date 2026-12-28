import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
import {percent} from '../letters.js';
import {inspect} from '../dispatch.js';
export default function(fig){
  exhibit(fig,215,(c,w,h,[t,n,k])=>{
    const p=t/100,cost=k/100,{x,y,trace}=plot(c,w,h,[0,1,.5,1],'Certain A','Certain B');
    const v=b=>inspect(b,.8,cost,n);
    trace(b=>v(b).value,'one');trace(b=>v(b).stop,'two');
    const q=v(p);
    centred(c,'Value before the next decision',w/2,10);
    spot(c,x(p),y(q.value),'three');
    return 'Act now '+num(q.stop,4)+'. Optimal value <b>'+num(q.value,4)+'</b>. Begin with <b>'+q.policy+'</b>. Extra value '+num(q.value-q.stop,4)+'.';
  },{format:[percent,String,scaled]});
}
