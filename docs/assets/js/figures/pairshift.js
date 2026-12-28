import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,pct,scaled} from '../press.js';
import {sigmoid,logit,softplus,percent} from '../letters.js';
export function preference(share,within,beta) {
  const gap=beta*(logit(within)-logit(.6));
  return {q:[share*within,share*(1-within),1-share],gap,loss:softplus(-gap)};
}
export default function(fig) {
  exhibit(fig,283,(c,w,h,[u,v,b])=>{
    const {q,gap,loss}=preference(u/100,v/100,b/100);
    [[.48,.32,.2],q].forEach((p,j)=>{
      const y=138*j;
      centred(c,j?'Policy':'Reference',w/2,y+15);
      p.forEach((t,i)=>bar(c,w,y+51+i*31,['Winner','Loser','Other'][i],t,pct(t),j?'two':'one'));
    });
    return 'Implied preference <b>'+pct(sigmoid(gap))+'</b>. DPO loss <b>'+num(loss,3)+'</b>. Winner probability '+(Math.abs(q[0]-.48)<1e-10?'at':q[0]<.48?'below':'above')+' reference.';
  },{format:[percent,percent,scaled]});
}
