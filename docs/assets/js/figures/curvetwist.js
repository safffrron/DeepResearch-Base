import { label, ruleLine, curve, pin, series, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct, scaled } from '../press.js';
import { sigmoid, logit, binaryKL, percent } from '../letters.js';
export function geometry(p,c,k){
  const z=logit(p),f=c*c*p*(1-p),grad=f/c;
  const vanilla=sigmoid(z+c*k*grad),natural=sigmoid(z+c*k*grad/f);
  return {f,grad,vanilla,natural,kl:binaryKL(p,vanilla)};
}
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,261,(c,w,h,[v,u,t])=>{
    const p=v/100,r=geometry(p,u/100,t/100);
    const X = a=>19+(w-38)*(a-.1)/4.9, Y = a=>189-144*a;
    label(c,'Updated probability vs scale',w/2,15);
    for (const y of [0,.5,1]) ruleLine(c,[X(.1),Y(y)],[X(5),Y(y)],'panel-2',1.5);
    ruleLine(c,[X(.1),Y(p)],[X(5),Y(p)],'ink-3',1,true);
    curve(c,series(99,i=>{const x=.1+i*.05;return [X(x),Y(geometry(p,x,t/100).vanilla)];}),'one',2.2);
    ruleLine(c,[X(.1),Y(r.natural)],[X(5),Y(r.natural)],'two',2);
    ruleLine(c,[X(u/100),35],[X(u/100),193],'ink-3',1,true);
    pin(c,X(u/100),Y(r.vanilla),'one',4);
    pin(c,X(u/100),Y(r.natural),'two',4);
    drag(c,[X(u/100),193],'ink-strong',x=>setRange(fig,1,10+490*(x-19)/(w-38)));
    label(c,'0.1',24,212);label(c,'5',w-20,212);
    label(c,'Ordinary '+pct(r.vanilla),w*.25,237,'one');
    label(c,'Natural '+pct(r.natural),w*.75,237,'two');
    return 'Ordinary '+pct(r.vanilla)+', natural '+pct(r.natural)+'. Parameter gradient '+num(r.grad,4)+'. Fisher '+num(r.f,4)+'. Ordinary step KL <b>'+num(r.kl,5)+'</b> nats.';
  },{format:[percent,scaled,scaled]});
}
