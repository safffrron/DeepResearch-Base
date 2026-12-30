import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit, mean } from '../waymarks.js';
import { series, label, ruleLine, handle, setRange, curve, pin, tile } from '../explore.js';
import { POINTS, start, step, value, tangent, linear } from './lazy.js';

const rms = a => Math.sqrt(mean(a.map(x => x * x)));
const grid = series(80, i => (i - 39.5) / 20);
const milestones = [0,1,2,5,10,20,40,80,120,180,250,350,500,700,950,1250,1600];
export const eta = .16;
export function experiment(m, seed) {
  // The same random prefix at both widths. Opposite readouts cancel at time zero.
  const net = start(m, randomFrom('paired ' + seed));
  for (let j = 1; j < m; j += 2) {
    net.w[j] = net.w[j-1]; net.b[j] = net.b[j-1];
  }
  const init = {m, w: net.w.slice(), b: net.b.slice()};
  const lin = linear(init);
  const gram = () => POINTS.flatMap(([x]) => POINTS.map(([y]) => tangent(net,x,y)));
  const base = gram();
  let t = 0;
  return milestones.map(target => {
    while (t < target) { step(net, eta); lin.step(eta); t++; }
    const a = grid.map(x => value(net,x)), b = grid.map(lin.value);
    const delta = gram().map((x,i) => x - base[i]);
    const err = f => rms(POINTS.map(([x,y]) => f(x)-y));
    return {m,t,a,b,delta,base,drift:rms(delta)/rms(base),gap:rms(a.map((v,i) => v-b[i])),
      fitted:err(x => value(net,x)), linear:err(lin.value)};
  });
}
export default function(fig) {
  const grip = handle(fig);
  let runs, seed = 3;
  exhibit(fig,w => w < 470 ? 557 : 314,(c,w,h,[k]) => {
    runs ??= [24,256].map(m => experiment(m,seed));
    const narrow = w < 470, width = narrow ? w : w/2;
    const pair = runs.map(run => run[k]), t = pair[0].t;
    const limit = Math.max(1.2,...pair.flatMap(r => [...r.a,...r.b].map(Math.abs)));
    label(c,'Network',w*.28,12,'one'); label(c,'Initial tangent',w*.70,12,'two');
    pair.forEach((q,d) => {
      const left = narrow ? 0 : d * width, top = 33 + (narrow ? d*243 : 0);
      const mid = left + width/2;
      label(c,q.m+' neurons',mid,top,'ink-strong');
      const x = v => mid + v*(width-20)/4, y = v => top + 70 - 51*v/limit;
      ruleLine(c,[x(-2),y(0)],[x(2),y(0)]);
      ruleLine(c,[mid,y(limit)],[mid,y(-limit)],'ink-3',1,true);
      const line = a => grid.map((v,i) => [x(v),y(a[i])]);
      curve(c,line(q.a),'one',2.8);
      c.save();c.setLineDash([5,3]);curve(c,line(q.b),'two',2);c.restore();
      POINTS.forEach(([u,v]) => pin(c,x(u),y(v),'ink-strong',3.3));
      label(c,'−2',x(-2)+4,top+128,'ink-3',10);
      label(c,'2',x(2)-3,top+128,'ink-3',10);
      q.delta.forEach((v,i) => {
        const u=mid-103+13*(i%6), b=top+147+13*Math.floor(i/6);
        tile(c,u,b,12,12,'ink-3',.12,2);
        tile(c,u,b,12,12,v>0?'three':'four',Math.min(1,Math.abs(v)/.24),2);
      });
      label(c,'RMS gap   '+num(q.gap,3),mid+47,top+164);
      label(c,'Drift   '+num(100*q.drift,1)+'%',mid+47,top+187);
      label(c,'Kernel change',mid+47,top+211,'ink-3',11);
    });
    const x = i => 13+(w-26)*i/(milestones.length-1);
    ruleLine(c,[13,h-17],[w-13,h-17]);
    milestones.forEach((_,i) => pin(c,x(i),h-17,i<=k?'one':'ink-3',2.3));
    grip(c,[x(k),h-17],'one',u => setRange(fig,0,(u-13)*(milestones.length-1)/(w-26)));
    return '<b>Start '+seed+' · step '+t+'</b> · Training RMS error, network / tangent. '+
      pair.map(q => q.m+' units <b>'+num(q.fitted,4)+' / '+num(q.linear,4)+'</b>').join(' · ')+'.';
  },{format:[k => String(milestones[k])],action:i=>{
    if(i===0){seed=seed%7+1;runs=null;}
    else{seed=3;runs=null;setRange(fig,0,milestones.length-1);}
  }});
}
