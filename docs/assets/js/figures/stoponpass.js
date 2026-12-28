import {exhibit} from '../waymarks.js';
import {pct,bar} from '../press.js';
import {power,percent} from '../letters.js';
import {firstPass} from '../counter.js';
export default function(fig) {
  exhibit(fig,175,(c,w,h,[k,t,s,f])=>{
    const r=firstPass(2**k,t/100,s/100,f/100);
    bar(c,w,24,'Exists',r.oracle,pct(r.oracle),'ink-3');
    bar(c,w,65,'Accepted',r.hit,pct(r.hit),'two');
    bar(c,w,106,'Correct',r.correct,pct(r.correct));
    bar(c,w,147,'No reply',1-r.hit,pct(1-r.hit),'four');
    return 'Stop at the first acceptance. Wrong reply <b>'+pct(r.hit-r.correct)+'</b>. '+(r.hit?'Among replies, <b>'+pct(r.precision)+'</b> are right.':'No accepted replies.');
  },{format:[power,percent,percent,percent]});
}
