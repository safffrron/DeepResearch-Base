import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot,path,pct,scaled} from '../press.js';
import {percent} from '../letters.js';
import {remove} from '../efficient.js';
export default function(fig){
  exhibit(fig,142,(c,w,h,[t,a,b])=>{
    const {full,now,error,bound}=remove(t/100,a/100,b/100),x=u=>15+(w-30)*(1+u)/2;
    const mid=(u)=>Math.min(w-45,Math.max(45,x(u)));
    stroke(c,[x(-1),73],[x(1),73]);
    [-1,0,1].forEach(i=>centred(c,String(i),x(i),91));
    path(c,[[x(full),46],[x(full),73],[x(now),73],[x(now),105]],'ink-3',1.5);
    centred(c,'full '+num(full),mid(full),23,'one');
    spot(c,x(full),46,'one',5);spot(c,x(now),105,'two',5);
    centred(c,'kept '+num(now),mid(now),126,'two');
    return 'Change <b>'+num(error,4)+'</b>. Worst possible at this mass '+num(bound)+'. '+(bound===0?'Nothing was lost.':pct(error/bound)+' of the bound.');
  },{format:[percent,scaled,scaled]});
}
