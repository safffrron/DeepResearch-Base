import { simplex, tag } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { softmax, kl, printable } from '../letters.js';
export default function(fig) {
  exhibit(fig,301,(c,w,h,[t],[mode])=>{
    const T=t/10,a=softmax([4,2,-1],T),b=softmax([3,-1,1],T);
    const target=mode==='soft'?a:[1,0,0];
    simplex(c, w, ['Right','Left','Unsure'], target, b, ['Target','Student']);
    const diff = b[1]-target[1];
    tag(c, diff < 0 ? '↑  Raise “left”' : diff > 0 ? '↓  Lower “left”' : 'No left update', w/2, 277, 148, diff < 0 ? 'three':'two');
    return 'Target '+target.map(pct).join(' / ')+', student '+b.map(pct).join(' / ')+'. Target-to-student KL <b>'+num(kl(target,b),4)+'</b> nats. Gradient on the “left” student logit for the unscaled cross-entropy <b>'+num((b[1]-target[1])/T,4)+'</b>.';
  },{format:[printable]});
}
