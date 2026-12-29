import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pin, ruleLine, series, tile, curve, handle, setRange } from '../explore.js';

export function profile(points,t) {
  const m=Math.max(...points);
  return {m, height:t<m?0:(m/t)**points.length, score:t>m?-points.length/t:null};
}

export default function(fig) {
  const drag=handle(fig);
  let seed=313, values=[.09,.27,.58,.76,.45,.22,.55,.84,.79,.02,.38,.95,.32,.43,.63,.44,.19,.52,.33,.68,.51,.29,.56,.87];
  exhibit(fig, 291, (c,w,h,[raw,n])=>{
    const points=values.slice(0,n),t=raw/100,{m,height,score}=profile(points,t);
    const x=u=>15+(w-30)*u/1.5, y=p=>248-104*p;
    label(c,'Which points fit inside [0, θ]?',w/2,15);
    tile(c,x(0),35,x(t)-x(0),48,'one',.12);
    ruleLine(c,[x(0),59],[x(1.5),59]);
    points.forEach((u,i)=>pin(c,x(u),44+10*(i%4),u>t?'four':u===m?'two':'one',4));
    label(c,'Likelihood relative to its peak',w/2,117);
    ruleLine(c,[x(0),y(0)],[x(1.5),y(0)]);
    ruleLine(c,[x(0),y(0)],[x(m),y(0)],'one',2.5);
    ruleLine(c,[x(m),y(0)],[x(m),y(1)],'two',1.5,true);
    curve(c,series(151,i=>{const u=m+(1.5-m)*i/150;return [x(u),y((m/u)**n)];}),'one',2.5);
    pin(c,x(m),y(1),'two',4);
    pin(c,x(m),y(0),'one',4);pin(c,x(m),y(0),'panel',2.6);
    ruleLine(c,[x(t),32],[x(t),y(height)],'ink-2',1.2,true);
    pin(c,x(t),y(height),'ink-strong',4.5);
    for(const u of [0,.5,1,1.5])label(c,u,x(u),271);
    drag(c,[x(t),88],'one',u=>setRange(fig,0,Math.round(150*(u-15)/(w-30))));
    return 'Maximum observation ' + num(m) + '. Relative likelihood <b>' + num(height,4) + '</b>. ' +
      (t<m ? points.filter(a=>a>t).length + ' outside the support.' : t===m ? 'At the peak the log likelihood jumps in from −∞. No ordinary derivative.' : 'Score ' + num(score) + '. Move the boundary left to improve the fit.');
  }, {format:[v=>num(v/100)],action(i,[_,n]){
    if(!i) setRange(fig,0,Math.round(100*Math.max(...values.slice(0,n))));
    else values=series(24,()=> (1+((seed=Math.imul(16807,seed)>>>0)%100))/100);
  }});
}
