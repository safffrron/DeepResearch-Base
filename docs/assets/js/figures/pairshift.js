import { simplex, ruleLine, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pct, scaled } from '../press.js';
import { sigmoid, logit, softplus, percent } from '../letters.js';
export function preference(share,within,beta) {
  const gap=beta*(logit(within)-logit(.6));
  return {q:[share*within,share*(1-within),1-share],gap,loss:softplus(-gap)};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,292,(c,w,h,[u,v,b])=>{
    const {q,gap,loss}=preference(u/100,v/100,b/100);
    const pos = simplex(c,w,['Other','Winner','Loser'],[.2,.48,.32],[q[2],q[0],q[1]],['Reference','Policy']);
    const left = pos([0,v/100,1-v/100]), other = pos([1,0,0]);
    ruleLine(c,other,left,'three',1.6,true);
    drag(c,pos([q[2],q[0],q[1]]),'two',(_,y)=>setRange(fig,0,100*(y-36)/142));
    centred(c,'Within the pair   '+v+'%  :  '+(100-v)+'%',w/2,272,'three');
    return 'Winner '+pct(q[0])+', loser '+pct(q[1])+', other '+pct(q[2])+'. Implied preference <b>'+pct(sigmoid(gap))+'</b>. DPO loss <b>'+num(loss,3)+'</b>. Winner probability '+(Math.abs(q[0]-.48)<1e-10?'at':q[0]<.48?'below':'above')+' reference.';
  },{format:[percent,percent,scaled]});
}
