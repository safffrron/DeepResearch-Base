import { simplex, curve, pin, series } from '../explore.js';
import { num } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';
import { pct, scaled } from '../press.js';
import { softmax, kl } from '../letters.js';
export function optimum(k,r) {
  const p=[r,.7*(1-r),.3*(1-r)], reward=[1,.4,0];
  const q=softmax(p.map((v,i)=>Math.log(v)+reward[i]/k));
  return {p,q,div:kl(q,p),score:q[0]+.4*q[1]};
}
export default function(fig) {
  exhibit(fig,292,(c,w,h,[u,v])=>{
    const {p,q,div,score}=optimum(u/100,v/100);
    const pos = simplex(c,w,['Clear','Vague','Wrong'],p,q,['Reference','Optimum']);
    const points = series(120, i => pos(optimum(.05 * 50**(i/119),v/100).q));
    curve(c, points, 'three', 1.35);
    pin(c,...pos(q),'two',5);
    centred(c,'Green traces all KL prices',w/2,271,'three');
    return 'Clear, vague, wrong. Reference '+p.map(pct).join(' / ')+', optimum '+q.map(pct).join(' / ')+'. Mean reward <b>'+num(score,3)+'</b>. KL <b>'+num(div,3)+'</b> nats. Penalised value <b>'+num(score-u*div/100,3)+'</b>.';
  },{format:[scaled,v=>v+'%']});
}
