import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
export function forecast(n,e,s){
  const bias=.9**n*e,variance=s*s*(1-.81**n)/.19;
  return [bias*bias,variance,bias*bias+variance];
}
export default function(fig){
  exhibit(fig,214,(c,w,h,[n,u,v])=>{
    const e=u/100,s=v/100,top=Math.max(1,Math.ceil(Math.max(e*e,s*s/.19)));
    const {x,y,trace}=plot(c,w,h,[1,30,0,top],'1 reward','30 rewards');
    forecast(n,e,s).forEach((z,i)=>{
      const ink=['two','one','three'][i];
      trace(t=>forecast(t,e,s)[i],ink);
      spot(c,x(n),y(z),ink);
    });
    centred(c,'Squared error of an n-step target',w/2,10);
    return 'Squared bias '+num(forecast(n,e,s)[0],3)+'. Variance '+num(forecast(n,e,s)[1],3)+'. Total <b>'+num(forecast(n,e,s)[2],3)+'</b>.';
  },{format:[String,scaled,scaled]});
}
