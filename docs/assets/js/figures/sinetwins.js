// Recover angles from a measured height, once on each semicircle.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, series, setRange } from '../explore.js';

export function angles(y) {
  const x = Math.sqrt(1-y*y), a = Math.asin(y);
  return {x, a, b: Math.PI-a, slope: x ? 1/x : null};
}

export default function (fig) {
  const drag = handle(fig);
  exhibit(fig, 344, (c, w, h, [height], [side]) => {
    const y = height/100, {x,a,b,slope} = angles(y);
    const cx = w/2, cy = 137, R = Math.min(105, (w-60)/2);
    const at = (u,v) => [cx+u*R,cy-v*R];
    label(c, 'One height, two angle choices', cx, 13, 'ink-strong', 14);
    ruleLine(c, at(0,-1.08), at(0,1.08));
    ruleLine(c, at(-1.08,0), at(1.08,0));
    for (const [d,ink] of [[1,'one'],[-1,'two']]) {
      const active = (d === 1) === (side === 'right');
      curve(c,series(121,i=>{
        const t=Math.PI*(i/120-.5);
        return at(d*Math.cos(t),Math.sin(t));
      }),ink,active?3.6:1.3);
      const p=at(d*x,y);
      if (active) {
        ruleLine(c,at(0,0),p,ink,1.8);
        // Increasing angle moves in the unit tangent direction (-y, d*x).
        pointTo(c,p,[p[0]-y*29,p[1]-d*x*29],'ink-strong',2.6);
      }
      pin(c,...p,ink,4);
    }
    const row=cy-y*R;
    ruleLine(c,[cx-R-15,row],[cx+R+15,row],'ink-strong',1,true);
    drag(c,[cx+R+15,row],'ink-strong',(_,py)=>setRange(fig,0,100*(cy-py)/R));
    for(const [j,t,d,ink] of [[0,b,-1,'two'],[1,a,1,'one']]) {
      const u=w*(j+.5)/2;
      label(c,num(t,3)+' rad',u,277,ink,14);
      label(c,slope===null?'Vertical inverse':'Slope '+num(d*slope,3),u,299,ink);
    }
    const right=side==='right', sign=right?1:-1;
    label(c,right?'Right half   ·   arcsin y':'Left half   ·   π − arcsin y',cx,326,right?'one':'two');
    return 'At height '+num(y)+', the selected angle is <b>'+num(right?a:b,3)+' radians</b>. '+
      (slope===null?'The two points coincide. The height has zero slope here, so the inverse has no finite one-sided derivative.':
      'Height changes at '+num(sign*x,3)+' per radian. The inverse slope is <b>'+num(sign*slope,3)+'</b> radians per unit of height.');
  },{format:[v=>num(v/100)],action:i=>setRange(fig,0,i?60:100)});
}
