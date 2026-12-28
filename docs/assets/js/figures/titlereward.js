import {num} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {bar,pct,scaled} from '../press.js';
import {softmax,kl} from '../letters.js';
export function optimum(k,r) {
  const p=[r,.7*(1-r),.3*(1-r)], reward=[1,.4,0];
  const q=softmax(p.map((v,i)=>Math.log(v)+reward[i]/k));
  return {p,q,div:kl(q,p),score:q[0]+.4*q[1]};
}
export default function(fig) {
  exhibit(fig,279,(c,w,h,[u,v])=>{
    const {p,q,div,score}=optimum(u/100,v/100);
    for(const [j,probs] of [p,q].entries()){
      const y=j*135;
      centred(c,j?'Optimal policy':'Reference',w/2,y+17);
      probs.forEach((t,i)=>bar(c,w,y+50+30*i,['Clear','Vague','Wrong'][i],t,pct(t),j?'two':'one'));
    }
    return 'Mean reward <b>'+num(score,3)+'</b>. KL <b>'+num(div,3)+'</b> nats. Penalised value <b>'+num(score-u*div/100,3)+'</b>.';
  },{format:[scaled,v=>v+'%']});
}
