import {exhibit,centred} from '../waymarks.js';
import {pct,bar,spot} from '../press.js';
import {percent} from '../letters.js';
export const leak=(r,p)=>1-(1-p)**(r-1);
export default function(fig) {
  exhibit(fig,190,(c,w,h,[r,k],[mode])=>{
    const p=k/100, group=mode==='family';
    centred(c,'One test copy and its relatives',w/2,15);
    for(let i=0;i<r;i++)spot(c,w/2+((i%10)-4.5)*Math.min(22,w/11),44+Math.floor(i/10)*24,i?'ink-3':'two',6);
    const prob=group?0:leak(r,p);
    bar(c,w,122,'In train',prob,pct(prob));
    bar(c,w,156,'Unseen',1-prob,pct(1-prob),'two');
    return 'Given that the amber copy is in test, the chance of at least one relative in training is <b>'+pct(prob)+'</b>.';
  },{format:[String,percent]});
}
