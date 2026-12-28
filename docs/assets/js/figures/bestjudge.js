import { num } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';
import { bar, pct, h } from '../press.js';
export function judge(e) {
  return {real:1/(2-e), js:h(e/2)-h(e)/2};
}
export default function(fig) {
  exhibit(fig,234,(c,w,h,[k],[what])=>{
    const e=k/100, {real,js}=judge(e), blind=what==='one';
    centred(c,'Posterior chance of being real',w/2,15);
    bar(c,w,51,'Legal',blind ? .5 : real,pct(blind ? .5 : real),'one');
    bar(c,w,83,'Wrong',blind ? .5 : 0,!e?'unseen':blind?'50%':'0%','two');
    centred(c,'Best accuracy with equal class sizes',w/2,129);
    bar(c,w,163,'This judge',blind ? .5 : (1+e)/2,pct(blind ? .5 : (1+e)/2),'one');
    bar(c,w,199,'All clues',(1+e)/2,pct((1+e)/2),'three');
    return 'The best game value for this judge is <b>'+num(-2+(blind?0:2*js),3)+'</b> bits. The true Jensen–Shannon divergence is <b>'+num(js,3)+'</b> bits.'+(!e?' The judge never sees a wrong border.':'');
  },{format:[v=>v+'%']});
}
