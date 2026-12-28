import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
import {power} from '../letters.js';
export function allocate(c,a,b) {
  const best=(a*c**b/b)**(1/(a+b));
  const loss=n=>n**(-a)+(c/n)**(-b);
  return {best,loss};
}
export default function(fig) {
  exhibit(fig,207,(c,w,h,[k,m,ai,bi])=>{
    const a=ai/100,b=bi/100,C=2**k,{best,loss}=allocate(C,a,b);
    const x0=Math.floor(Math.log2(best))-5,x1=x0+10;
    const {x,y,trace}=plot(c,w,h,[x0,x1,1,4],'Smaller model','Larger model');
    const f=v=>loss(2**v)/loss(best);
    trace(f,'one');spot(c,x(Math.log2(best)),y(1),'three',5);
    const n=best*2**(m/10);
    spot(c,x(Math.log2(n)),y(f(Math.log2(n))),'two',5);
    return 'Best split <b>'+num(best,2)+'</b> model units and <b>'+num(C/best,2)+'</b> data units. Chosen model '+num(n,2)+', data '+num(C/n,2)+'. Reducible loss <b>'+num(loss(n)/loss(best),3)+'×</b> the minimum.';
  },{format:[power,v=>num(2**(v/10),2)+'×',scaled,scaled]});
}
