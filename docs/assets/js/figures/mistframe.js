import { randomFrom } from '../maze.js';
import { normal } from '../chance.js';
import { centred,exhibit,pixels,picture } from '../waymarks.js';
import { pct } from '../press.js';
import { angle,coeff,degrees } from '../diffusion.js';
const left=pixels([-1,1]), right=pixels([1,1]);
export function develop(t,seed,side) {
  const rand=randomFrom('glass'+seed),[a,b]=coeff(t);
  const measured=(side===1?right:left).map(v=>a*v+b*normal(rand));
  const odds=measured.reduce((s,x,i)=>s+(right[i]-left[i])*x,0)*a/(b*b);
  const p=1/(1+Math.exp(-odds));
  return {measured,p,guess:right.map((x,i)=>p*x+(1-p)*left[i])};
}
export default function(fig) {
  let seed=3;
  exhibit(fig,w=>Math.min(224,w*.46)+66,(c,w,h,[d],[side])=>{
    const r=develop(angle(d),seed,Number(side)),n=h-66;
    [r.measured,r.guess].forEach((a,i)=>{
      const x=w*(.25+.5*i);
      centred(c,i?'Best mean':'Reading',x,15);
      picture(c,a,x-n/2,38,n);
    });
    return 'Probability of right <b>'+pct(r.p)+'</b>. The same noise is used for both directions until you draw again. The display clips the ink. The inference uses the original numbers.';
  },{format:[degrees],action:()=>{seed++;}});
}
