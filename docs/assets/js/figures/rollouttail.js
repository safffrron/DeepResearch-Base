import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
export const costs=(t,r,v)=>[r*(1-.9**t)/.1,v*.9**t,r*(1-.9**t)/.1+v*.9**t];
export default function(fig){
  exhibit(fig,210,(c,w,h,[n,r,v])=>{
    const f=t=>costs(t,r/100,v/100);
    const {x,y,trace}=plot(c,w,h,[0,30,0,Math.max(1,Math.ceil(Math.max(r/10,v/100)))],'0 steps','30');
    f(n).forEach((a,i)=>{
      const ink=['two','one','three'][i];trace(t=>f(t)[i],ink);spot(c,x(n),y(a),ink,3);
    });
    centred(c,'Upper bound on absolute error',w/2,11);
    return 'Rewards '+num(f(n)[0],3)+' plus tail '+num(f(n)[1],3)+' gives <b>'+num(f(n)[2],3)+'</b>.';
  },{format:[String,scaled,scaled]});
}
