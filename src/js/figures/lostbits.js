import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,plot,path,scaled} from '../press.js';
import {ramp} from '../scaling.js';
export default function(fig){
  exhibit(fig,219,(c,w,h,[k,n])=>{
    const q=k/100,a=ramp(q,false,n),b=ramp(q,true,n),{x,y}=plot(c,w,h,[0,n,0,Math.max(1,Math.ceil(n*q),a.weight,b.weight)],'Start',String(n));
    for(const [v,ink] of [[a,'two'],[b,'one']])path(c,v.traj.map((m,i)=>[x(i),y(m)]),ink);
    stroke(c,[x(0),y(0)],[x(n),y(n*q)],'ink',1,true);
    centred(c,'Sum of transmitted values',w/2,10);
    return 'Exact '+num(n*q)+'. Plain '+num(a.weight,0)+'. Feedback <b>'+num(b.weight,0)+'</b>. Unsent residual '+num(b.residual,3)+'.';
  },{format:[scaled,String]});
}
