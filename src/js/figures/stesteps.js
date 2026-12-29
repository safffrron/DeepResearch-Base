import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {stroke,plot,spot,path,scaled} from '../press.js';
import {ste,clamp} from '../efficient.js';
import {roundTo} from '../scaling.js';
export default function(fig){
  exhibit(fig,201,(c,w,h,[u,r,n])=>{
    const a=ste(u/100,r/100,n),q=v=>clamp(roundTo(v,1),-2,2),end=a.at(-1);
    const {x,y}=plot(c,w,h,[0,n,-3,3],'start',n+' updates');
    stroke(c,[x(0),y(1.3)],[x(n),y(1.3)],'three',1.6,true);
    path(c,a.map((v,i)=>[x(i),y(v)]));
    path(c,a.flatMap((v,i)=>[[x(i),y(q(v))],[x(Math.min(i+1,n)),y(q(v))]]),'two');
    spot(c,x(n),y(q(end)),'two');spot(c,x(n),y(end),'one',3);
    return 'Shadow <b>'+num(end,3)+'</b>. Forward '+q(end)+'. Half squared loss '+num(.5*(q(end)-1.3)**2,3)+'. '+(Math.abs(end)>2?'The surrogate derivative is zero here.':'The dashed line marks the target.');
  },{format:[scaled,scaled,String]});
}
