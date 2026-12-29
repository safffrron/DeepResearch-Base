import { simplex, label, curve, series, ruleLine, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct, scaled } from '../press.js';
import { softmax, kl } from '../letters.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,320,(c,w,h,[s])=>{
    const t=s/100,p=softmax([4,2,0],t),q=softmax([3,0,1],t);
    const pos=simplex(c,w,['First','Second','Third'],p,q,['Teacher','Student']);
    for(const [logits,ink] of [[[4,2,0],'one'],[[3,0,1],'two']]){
      curve(c,series(96,i=>pos(softmax(logits,.25+.05*i))),ink,1.6);
    }
    const X=t=>24+(w-48)*(t-.25)/4.75;
    ruleLine(c,[X(.25),275],[X(5),275]);
    drag(c,[X(t),275],'ink-strong',x=>setRange(fig,0,25+475*(x-24)/(w-48)));
    label(c,'0.25',25,297); label(c,'Temperature',w/2,297); label(c,'5',w-24,297);
    return 'Teacher '+p.map(pct).join(' / ')+', student '+q.map(pct).join(' / ')+'. Teacher to student KL <b>'+num(kl(p,q),5)+'</b> nats. With the temperature squared multiplier, '+num(t*t*kl(p,q),5)+'.';
  },{format:[scaled]});
}
