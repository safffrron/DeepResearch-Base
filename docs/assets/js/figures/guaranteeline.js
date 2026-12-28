import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,plot,spot} from '../press.js';
import {percent} from '../letters.js';
import {response} from '../dispatch.js';
export default function(fig){
  exhibit(fig,224,(c,w,h,[u,v])=>{
    const a=u/100,b=v/100,q=response(a,b),{x,y,trace}=plot(c,w,h,[0,1,0,2],'Blue 0','1');
    trace(k=>Math.min(2*k,1-k),'one');trace(k=>Math.max(2*k,1-k),'two');
    stroke(c,[x(1/3),y(2)],[x(1/3),y(0)],'ink-3',1,true);
    centred(c,'Payment under a best reply',w/2,11);
    spot(c,x(a),y(q.lower),'one');spot(c,x(b),y(q.upper),'two');
    return 'Guaranteed '+num(q.lower,3)+'. At risk '+num(q.upper,3)+'. Gap <b>'+num(q.gap,3)+'</b>. The exact intersection is at one third.';
  },{format:[percent,percent]});
}
