import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {avg,percent} from '../letters.js';
export function report(t,cost){
  const scores=[.1,.4,.6,.9],answered=scores.filter(v=>v>=t);
  const risk=answered.length?1-avg(answered):null;
  return {coverage:answered.length/4,risk,loss:avg(scores.map(p=>p>=t?1-p:cost))};
}
export default function(fig) {
  exhibit(fig,150,(c,w,h,[t,a])=>{
    const {coverage,risk,loss}=report(t/100,a/100);
    bar(c,w,28,'Coverage',coverage,pct(coverage));
    bar(c,w,76,'Risk',risk??0,risk===null?'—':pct(risk),'two');
    bar(c,w,122,'Mean cost',loss,num(loss,3),'three');
    return 'Best threshold with these calibrated probabilities <b>'+pct(1-a/100)+'</b>. '+(risk===null?'With no answers there is no error rate to report.':'Risk counts errors among the answers given.');
  },{format:[percent,v=>num(v/100)]});
}
