import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,plot,spot,scaled} from '../press.js';
import {percent} from '../letters.js';
import {expectile} from '../ledger.js';
export default function(fig){
  exhibit(fig,218,(c,w,h,[v,t])=>{
    const f=v/100,k=t/100,{x,y,trace}=plot(c,w,h,[0,1,1,3],'Low tail','High tail');
    const m=expectile(f,.5),b=expectile(f,k);
    trace(t=>expectile(f,t),'one');stroke(c,[x(0),y(m)],[x(1),y(m)],'two',1,true);
    spot(c,x(k),y(b),'one');spot(c,x(.5),y(m),'two',3);
    centred(c,'Value fitted to recorded actions',w/2,10);
    return 'Mean '+num(m,3)+'. Expectile <b>'+num(b,4)+'</b>. Largest observed score 3.';
  },{format:[percent,scaled]});
}
