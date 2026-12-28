import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,pct} from '../press.js';
import {softmax} from '../letters.js';
export function terms(t,mode) {
  const scores=[.7,.8,.35,-.1];
  const q=softmax(scores,t);
  const p=mode==='one'?[1,0,0,0]:[...softmax(scores.slice(0,2),t),0,0];
  return {q,p,grad:q.map((v,i)=>(v-p[i])/t)};
}
export default function(fig) {
  exhibit(fig,238,(c,w,h,[u],[mode])=>{
    const {q,grad}=terms(u/100,mode);
    const m=Math.max(...grad.map(Math.abs)),y=112,span=56;
    stroke(c,[3,y],[w-3,y],'ink-3');
    centred(c,'Gradient of the loss',w/2,14);
    grad.forEach((v,i)=>{
      const x=w*(i+.5)/4,r=Math.min(20,w/13);
      c.fillStyle=color(v<0?'one':'two');
      c.fillRect(x-r,y,2*r,-v/m*span);
      centred(c,num(v,2),x,y-v/m*(span+12)+(v>0?-5:5),'ink-2',11);
      centred(c,['Card A','Card B','Card C','Card D'][i],x,204,'ink-2',11);
      centred(c,pct(q[i]),x,223,'ink-3',11);
    });
    return 'On B the derivative is <b>'+num(grad[1],3)+'</b>. A gradient step would '+(grad[1]>0?'lower':'raise')+' its score if the scores were independent.';
  },{format:[v=>num(v/100)]});
}
