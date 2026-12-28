import {exhibit} from '../waymarks.js';
import {pct,bar} from '../press.js';
import {percent} from '../letters.js';
export function bounds(a,t){return [Math.max(0,(a-t)/(1-t)),Math.min(1,a/(1-t))];}
export default function(fig) {
  exhibit(fig,156,(c,w,h,[a,t])=>{
    const [lo,hi]=bounds(a/100,t/100);
    bar(c,w,29,'Observed',a/100,pct(a/100),'ink-3');
    bar(c,w,77,'Lower',lo,pct(lo),'two');
    bar(c,w,124,'Upper',hi,pct(hi));
    return 'Clean accuracy can lie anywhere from <b>'+pct(lo)+'</b> to <b>'+pct(hi)+'</b> given these two numbers alone.';
  },{format:[percent,percent]});
}
