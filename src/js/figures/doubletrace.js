// r = 2 cos θ, starting at θ = -π/2. One half-turn covers the disk.
import { color, num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { handle, label, pin, ruleLine, setRange } from '../explore.js';

export function sweep(t) {
  const r=2*Math.sin(t), counted=t-Math.sin(2*t)/2;
  return {r,x:1-Math.cos(2*t),y:-Math.sin(2*t),counted,covered:Math.min(Math.PI,counted)};
}

export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,345,(c,w,h,[deg])=>{
    const t=deg*Math.PI/180, {r,x,y,counted,covered}=sweep(t);
    const R=Math.min(105,(w-35)/2), cx=w/2, cy=147;
    const at=(u,v)=>[cx+(u-1)*R,cy-v*R];
    function paint(start,end,ink) {
      if(end<=start)return;
      c.save();c.beginPath();c.moveTo(...at(0,0));
      c.arc(cx,cy,R,Math.PI-2*start,Math.PI-2*end,true);
      c.closePath();c.fillStyle=color(ink);c.globalAlpha=.43;c.fill();c.restore();
    }
    paint(0,Math.min(t,Math.PI),'one');
    paint(Math.PI,t,'two');
    c.strokeStyle=color('ink-3');c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();
    const tip=at(x,y), O=at(0,0);
    ruleLine(c,O,tip,deg>180?'two':'one',2.5);
    pin(c,...O,'ink-strong',3);pin(c,cx,cy,'ink-3',2);
    const name=deg<=180?'First pass':'Retracing';
    label(c,name+'    ·    θ = '+(deg-90)+'°',cx,16,deg<=180?'one':'two',15);
    drag(c,tip,deg>180?'two':'one',(px,py)=>{
      // Unwrap the angle around the centre of the disk relative to the current pass.
      const delta=Math.atan2(cy-py,px-cx)-Math.PI-2*t;
      setRange(fig,0,deg+90/Math.PI*Math.atan2(Math.sin(delta),Math.cos(delta)));
    });
    for(const [j,title,v,ink] of [[0,'Distinct area',covered,'one'],[1,'Integral',counted,'two']]) {
      const u=w*(j+.5)/2;
      label(c,title,u,282,ink);
      label(c,num(v/Math.PI,3)+'π',u,306,ink,17);
    }
    label(c,'Counted twice   '+num((counted-covered)/Math.PI,3)+'π',cx,333);
    return 'Radius <b>'+num(Math.abs(r)<1e-9?0:r,3)+'</b>. The segment ends at ('+num(x,2)+', '+num(y,2)+'). '+
      (deg>180?'Every new sector lies on an old one. The extra count is <b>'+num(counted-covered,3)+'</b>.':
      deg===180?'The tip is back at the origin. The disk is complete.':'The integral and the covered area agree so far.');
  }, {format:[v=>v+'°'],action:i=>setRange(fig,0,[0,180,270,360][i])});
}
