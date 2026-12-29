import { label, ruleLine, pin, tag, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { avg, percent } from '../letters.js';
export function report(t,cost){
  const scores=[.1,.4,.6,.9],answered=scores.filter(v=>v>=t);
  const risk=answered.length?1-avg(answered):null;
  return {coverage:answered.length/4,risk,loss:avg(scores.map(p=>p>=t?1-p:cost))};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,294,(c,w,h,[t,a])=>{
    const {coverage,risk,loss}=report(t/100,a/100);
    const X = v=>20+(w-40)*v, cutoff = X(t/100), best = X(1-a/100);
    label(c,'Defer',39,15,'two');label(c,'Answer',w-42,15,'one');
    ruleLine(c,[20,66],[w-20,66]);
    for(const p of [.1,.4,.6,.9]){
      const answer = p*100>=t, ink = answer?'one':'two', y = answer?36:105;
      ruleLine(c,[X(p),66],[X(p),y],ink,1.5);
      pin(c,X(p),66,ink,4);
      tag(c,Math.round(100*p)+'%',X(p),y,39,ink,24);
    }
    const Y = v=>227-93*v;
    ruleLine(c,[cutoff,66],[cutoff,Y(loss)],'ink-strong',1,true);
    ruleLine(c,[20,Y(0)],[w-20,Y(0)]);
    let prev = report(0,a/100).loss;
    for(const d of [10,40,60,90,100]){
      const low = ({10:0,40:10,60:40,90:60,100:90})[d];
      const next = report((d+.01)/100,a/100).loss;
      ruleLine(c,[X(low/100),Y(prev)],[X(d/100),Y(prev)],'three',2.6);
      ruleLine(c,[X(d/100),Y(prev)],[X(d/100),Y(next)],'three',1,true);
      prev = next;
    }
    pin(c,best,Y(report((100-a)/100,a/100).loss),'three',5);
    drag(c,[cutoff,Y(loss)],'ink-strong',x=>setRange(fig,0,100*(x-20)/(w-40)));
    label(c,'Mean cost   '+num(loss,3),w/2,249,'three',14);
    label(c,'Coverage '+pct(coverage)+'    Risk '+(risk===null?'—':pct(risk)),w/2,274);
    return 'Mean cost '+num(loss,3)+', coverage '+pct(coverage)+', risk '+(risk===null?'not defined':pct(risk))+'. Best threshold with these calibrated probabilities <b>'+pct(1-a/100)+'</b>. '+(risk===null?'With no answers there is no error rate to report.':'Risk counts errors among the answers given.');
  },{format:[percent,v=>num(v/100)]});
}
