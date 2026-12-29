// Parameterise by y. A tangent may survive even when the equation gives 0 = 0.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange } from '../explore.js';

export function contact(t, mode, sign) {
  if (mode === 'cross') return {x:sign*t, y:t, dx:sign, fx:-2*sign*t, fy:2*t};
  return {x:t*t,y:t,dx:2*t,fx:mode==='square'?0:1,fy:mode==='square'?0:-2*t};
}

export default function (fig) {
  const drag=handle(fig);
  let sign=1;
  exhibit(fig,323,(c,w,h,[u],[mode])=>{
    const t=u/100, crossing=mode==='cross', {x,y,dx,fx,fy}=contact(t,mode,sign);
    const r=Math.min(78,(w-26)/3), cx=w/2, cy=142;
    const at=(v,z)=>[cx+r*v,cy-r*z];
    label(c, crossing?'F = y² − x²':mode==='square'?'F = (x − y²)²':'F = x − y²',cx,15,'ink-strong',15);
    ruleLine(c,at(-1.42,0),at(1.42,0)); ruleLine(c,at(0,-1.31),at(0,1.31));
    if(crossing) ruleLine(c,at(sign*1.18,-1.18),at(-sign*1.18,1.18),'ink-3',2);
    curve(c,series(161,j=>{
      const p=contact(2.28*(j/160-.5),mode,sign);
      return at(p.x,p.y);
    }),'one',2.8);
    const d=.46/Math.hypot(dx,1);
    ruleLine(c,at(x-d*dx,y-d),at(x+d*dx,y+d),'two',3,true);
    drag(c,at(x,y),'one',(_,py)=>setRange(fig,0,100*(cy-py)/r));
    const slope=dx ? num(1/dx,2) : 'vertical';
    label(c,'Fx = '+num(fx)+'      Fy = '+num(fy),cx,271);
    label(c,'Selected tangent   ·   '+slope,cx,300,'two',14);
    fig.querySelectorAll('.button')[1].disabled=!crossing;
    return 'At <b>('+num(x,3)+', '+num(y)+')</b> the chosen branch has '+(dx?'slope '+slope:'a vertical tangent')+'. '+
      (fx===0&&fy===0?(crossing?'The other branch has the opposite slope. The equation gives 0 = 0.':'Squaring has erased both first derivatives. The set of points is unchanged.'):
       fy===0?'Use y as the input. Here dx/dy is zero.':'The equation gives dy/dx = −F<sub>x</sub>/F<sub>y</sub>.');
  },{format:[v=>num(v/100)],action:i=>{if(i) sign=-sign; else setRange(fig,0,0);}});
}
