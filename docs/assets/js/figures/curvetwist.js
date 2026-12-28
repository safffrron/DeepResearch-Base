import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {pct,bar,scaled} from '../press.js';
import {sigmoid,logit,binaryKL,percent} from '../letters.js';
export function geometry(p,c,k){
  const z=logit(p),f=c*c*p*(1-p),grad=f/c;
  const vanilla=sigmoid(z+c*k*grad),natural=sigmoid(z+c*k*grad/f);
  return {f,grad,vanilla,natural,kl:binaryKL(p,vanilla)};
}
export default function(fig){
  exhibit(fig,148,(c,w,h,[v,u,t])=>{
    const p=v/100,r=geometry(p,u/100,t/100);
    bar(c,w,25,'Start',p,pct(p),'ink-3');
    bar(c,w,73,'Ordinary',r.vanilla,pct(r.vanilla));
    bar(c,w,121,'Natural',r.natural,pct(r.natural),'two');
    return 'Parameter gradient '+num(r.grad,4)+'. Fisher '+num(r.f,4)+'. Ordinary step KL <b>'+num(r.kl,5)+'</b> nats.';
  },{format:[percent,scaled,scaled]});
}
