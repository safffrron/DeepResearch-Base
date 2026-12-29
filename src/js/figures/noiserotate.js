import { handle, setRange } from '../explore.js';
import { arrow, color, num } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';
import { scaled, spot, stroke } from '../press.js';
import { angle, coeff, degrees } from '../diffusion.js';
export function rotate(x,e,t) {
  const [a,b]=coeff(t);
  return [a*x+b*e,-b*x+a*e];
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,248,(c,w,h,[d,x,e])=>{
    const t=angle(d),[a,b]=coeff(t),[y,v]=rotate(x/100,e/100,t);
    const r=Math.min(39,(w-34)/5),point=(u,v)=>[w/2+u*r,117-v*r];
    for(const [i,j] of [[1,0],[0,1]])stroke(c,point(-2.35*i,-2.35*j),point(2.35*i,2.35*j));
    for(const [i,j,ink] of [[a,b,'one'],[-b,a,'two']])arrow(c,point(0,0),point(2.45*i,2.45*j),color(ink));
    const p=point(x/100,e/100);
    stroke(c,p,point(y*a,y*b),'one',1.6,true);stroke(c,p,point(-v*b,v*a),'two',1.6,true);
    drag(c, p, 'ink-strong', (u, z) => {
      setRange(fig, 1, 100 * (u - w / 2) / r);
      setRange(fig, 2, 100 * (117 - z) / r);
    });
    spot(c,...point(y*a,y*b),'one');spot(c,...point(-v*b,v*a),'two');
    centred(c,'Blue reads the state, amber the velocity',w/2,233,'ink-2',w<320?11:12);
    return 'State <b>'+num(y,3)+'</b>, velocity <b>'+num(v,3)+'</b>. Sum of squares <b>'+num(y*y+v*v,3)+'</b>. Rotating back gives '+num(a*y-b*v,2)+' and '+num(b*y+a*v,2)+'.';
  },{format:[degrees,scaled,scaled]});
}
