import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { plot, spot, pct } from '../press.js';
export const need = (p,delta=.05)=>Math.ceil(Math.log(delta)/Math.log1p(-p));
export default function(fig) {
  exhibit(fig,207,(c,w,h,[k,n])=>{
    const p=k/10000,m=Math.max(n,Math.ceil(need(p)*1.3)),f=t=>Math.exp(t*Math.log1p(-p));
    const {x,y,trace}=plot(c,w,h,[0,m,0,1],'No samples',m+' samples');
    trace(f,'one'); spot(c,x(n),y(f(n)),'two',5);spot(c,x(need(p)),y(f(need(p))),'three',4);
    return 'In '+n+' draws expect <b>'+num(n*p,2)+'</b> examples. Chance of seeing none <b>'+pct(f(n))+'</b>. For at least a 95% chance of one, draw <b>'+need(p)+'</b>.';
  },{format:[v=>num(v/100,2)+'%',String]});
}
