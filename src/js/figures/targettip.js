import { curve, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';
import { scaled, plot, stroke, pct, spot } from '../press.js';
import { pdf } from '../diffusion.js';
export function combine(x,sigma){
  const p=1/(1+Math.exp(-2*x/sigma**2));
  const plus=-(x-1)/sigma**2, minus=-(x+1)/sigma**2;
  return {p,plus,minus,score:p*plus+(1-p)*minus};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,286,(c,w,h,[u,v])=>{
    const x=u/100,s=v/100,{p,plus,minus,score}=combine(x,s);
    const lim=Math.max(2,Math.ceil(Math.max(Math.abs(plus),Math.abs(minus))));
    const z=t=>w/2+(w-100)*t/(2*lim);
    const {trace, x: X, y: Y} = plot(c,w,158,[-3,3,0,.5/(s*Math.sqrt(2*Math.PI))+.13],'−3','3');
    stroke(c,[X(x),12],[X(x),Y(0)],'ink-3',1,true);
    for (const [mu,ink] of [[-1,'two'],[1,'one']]) {
      const density = t => .5*pdf(t,mu,s*s);
      trace(density,ink);
      spot(c,X(x),Y(density(x)),ink);
    }
    drag(c,[X(x),Y(0)],'ink-strong',u=>setRange(fig,0,100*(6*(u-37)/(w-54)-3)));
    centred(c,'Left '+pct(1-p),w*.25,179,'two');
    centred(c,'Right '+pct(p),w*.75,179,'one');
    stroke(c,[z(-lim),219],[z(lim),219]);
    stroke(c,[z(minus),219],[z(plus),219],'ink-2',2);
    for(const [val, ink, mass] of [[minus,'two',1-p],[plus,'one',p]]) {
      spot(c,z(val),219,ink,16*Math.sqrt(mass));
      spot(c,z(val),219,ink,1.75);
    }
    const a = z(score);
    curve(c,[[a-8,247],[a,225],[a+8,247],[a-8,247]],'ink-strong');
    centred(c,'−'+lim,14,219);centred(c,String(lim),w-14,219);
    centred(c,'Balance point   '+num(score,3),w/2,267,'ink-strong');
    return 'At the reading '+num(x)+' the posterior probability of right is '+pct(p)+'. The two targets are <b>'+num(minus)+'</b> and <b>'+num(plus)+'</b>. Their weighted mean is the noisy score <b>'+num(score,3)+'</b>.';
  },{format:[scaled,scaled]});
}
