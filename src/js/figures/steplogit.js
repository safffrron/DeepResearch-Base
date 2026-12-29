import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pin, ruleLine, series, curve, pointTo } from '../explore.js';

export function fit(b,m) {
  const p=1/(1+Math.exp(-b)),score=m-4*p,info=4*p*(1-p);
  const log=-4*Math.log1p(Math.exp(-b))-(4-m)*b;
  return {p,score,info,log,next:b+score/info};
}
export function path(steps,m) {
  let b=0, trace=[b];
  for(let i=0;i<steps;i++){ b=fit(b,m).next; trace.push(b); }
  return trace;
}
export default function(fig) {
  let steps=0;
  exhibit(fig,309,(c,w,h,_,[kind])=>{
    const m=+kind,trace=path(steps,m),b=trace[steps],{score,info,log,next}=fit(b,m);
    label(c,'Each disk has area proportional to weight',w/2,16,'ink-2',w<310?10:12);
    for(let i=0;i<4;i++){
      const u=w*(i+.5)/4,y=+(i>=2 && i<m);
      pin(c,u,52,'ink-3',1.4);
      pin(c,u,52,i<m?'one':'four',17*Math.sqrt(info));
      label(c,(i<2?'−1':'+1')+' → '+y,u,87);
    }
    label(c,'log likelihood',w*.26,118,'one');label(c,'quadratic',w*.74,118,'two');
    const x=t=>18+(w-36)*(t+1)/16, y=v=>139-v*25;
    c.save();c.beginPath();c.rect(12,132,w-24,130);c.clip();
    ruleLine(c,[x(-1),y(0)],[x(15),y(0)],'ink-3',1,true);
    curve(c,series(321,i=>[x(i/20-1),y(fit(i/20-1,m).log)]),'one',2.6);
    curve(c,series(321,i=>{const t=i/20-1,d=t-b;return [x(t),y(log+d*score-d*d*info/2)];}),'two',1.4);
    trace.forEach(t=>pin(c,x(t),y(fit(t,m).log),'one',2.4));
    pin(c,x(b),y(log),'one',5);
    const width=x(next)-x(b);
    ruleLine(c,[x(next),y(log+(next-b)*score/2)],[x(next),254],'two',1.4,true);
    if(width>9)pointTo(c,[x(b),254],[x(next),254],'two');
    c.restore();
    for(const v of [0,4,8,12])label(c,v,x(v),277);
    label(c,'slope β',w/2,296);
    return 'Step ' + steps + '. β = <b>' + num(b,4) + '</b> → ' + num(next,4) +
      '. Score ' + num(score,6) + ', information ' + num(info,6) + '. ' +
      (steps===12?'Last displayed step. ':'') + (m===4 ? 'The slope keeps growing.' : 'The optimum is log 3 ≈ 1.0986.');
  },{action(i){steps=i===0?Math.min(12,steps+1):i===1?Math.max(0,steps-1):0;}});
}
