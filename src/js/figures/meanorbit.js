import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, curve, ruleLine, pointTo, pin, series, handle, setRange } from '../explore.js';

export function norm(a,b,e,center){
  const r=center?0:b,d=Math.sqrt(a*a+r*r+e);
  return {common:r/d,signal:a/d,gain:1/d,radial:e/d**3};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,345,(c,w,h,[offset,power],[eps])=>{
    const b=offset/20,a=10**(-power),e=+eps,L=norm(a,b,e,true),R=norm(a,b,e,false);
    const s=Math.min(93,(w-54)/2),x=t=>w/2+s*t,y=t=>148-s*t;
    label(c,'Contrast ↑',w/2,16);
    curve(c,series(151,i=>[x(Math.cos(i*Math.PI/75)),y(Math.sin(i*Math.PI/75))]),'ink-3',1);
    ruleLine(c,[x(-1.08),y(0)],[x(1.08),y(0)]);
    ruleLine(c,[x(0),y(-1.06)],[x(0),y(1.13)]);
    for(const [q,ink] of [[L,'one'],[R,'two']]){
      const p=[x(q.common),y(q.signal)];
      if(Math.hypot(q.common,q.signal)*s>10)pointTo(c,[x(0),y(0)],p,ink,2.2);
      pin(c,...p,ink,ink==='one'?5.5:3.6);
    }
    label(c,'Common offset →',w/2,267);
    const u=v=>w/2+(w-46)*v/4;
    ruleLine(c,[u(-2),293],[u(2),293]);
    drag(c,[u(b),293],'two',v=>setRange(fig,0,Math.round(80*(v-w/2)/(w-46))));
    label(c,'Layer norm',w*.26,325,'one');label(c,'RMS norm',w*.74,325,'two');
    return 'Layer norm keeps contrast <b>'+num(L.signal,4)+'</b>. RMS norm keeps '+num(R.signal,4)+' and common part '+num(R.common,4)+
      '. Layer-norm gain for a new perpendicular perturbation '+num(L.gain,2)+', along the contrast '+num(L.radial,4)+'.';
  },{format:[u=>num(u/20),v=>String(10**(-v))],action(){setRange(fig,0,0);}});
}
