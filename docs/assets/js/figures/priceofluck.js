import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { bits, h as entropy, pct, plot, spot, stroke } from '../press.js';
export default function(fig) {
  exhibit(fig,206,(c,w,h,[k,j])=>{
    const p=k/20, q=j/100, {x,y,trace}=plot(c,w,h,[.01,.99,2,9],'1% wrong','99% wrong');
    trace(t=>2+bits(p,t),'one');
    stroke(c,[x(.01),y(2+entropy(p))],[x(.99),y(2+entropy(p))],'ink-3',1,true);
    spot(c,x(q),y(2+bits(p,q)),'two',5);
    return '<b>'+k+' mistakes in 20.</b> Best fit '+pct(p)+'. Cost at the amber point <b>'+num(2+bits(p,q),3)+'</b> bits per sign, '+num(bits(p,q)-entropy(p),3)+' above the minimum.';
  },{format:[String,v=>v+'%']});
}
