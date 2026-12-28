import {num} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {scaled,plot,spot} from '../press.js';
export function jet(z,u){
  const a=Math.tanh(z),d=2*(u-a);
  return {a,d,grad:d*(1-a*a)};
}
export default function(fig){
  exhibit(fig,219,(c,w,h,[t,k])=>{
    const u=k/100,{a,d,grad}=jet(t/100,u);
    const {x,y,trace}=plot(c,w,h,[-1,1,-3,1],'Action −1','1');
    const f=v=>1-(u-v)**2;
    trace(f,'one');spot(c,x(a),y(f(a)),'two',5);spot(c,x(u),y(1),'three',4);
    centred(c,'Critic as a function of action',w/2,12);
    return 'Action '+num(a,4)+'. Critic slope '+num(d,4)+'. Actor parameter gradient <b>'+num(grad,5)+'</b>.';
  },{format:[scaled,scaled]});
}
