// A is the identity, but the two copies of the plane can have different rulers.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pointTo, ruleLine, series, setRange, tag } from '../explore.js';

export function checkPair(g,h,x,y) {
  // Test x = e1, e2 separately against the same output vector (1,1).
  return {residual:[x-1,g*y-h], wanted:[1,h/g]};
}

export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,342,(c,w,h,[a,b],[weights])=>{
    const [g,k]=weights.split(',').map(Number);
    const {residual}=checkPair(g,k,a/10,b/10);
    const hit=residual.every(q=>Math.abs(q)<1e-9);
    const R=Math.min(74,(w-36)/3.4), O=w/2-.54*R, at=(u,v)=>[O+R*u,191-R*v];
    label(c,'Find the returning vector',w/2,16,'ink-strong',15);
    for(const t of [0,1,2]){
      ruleLine(c,at(t,-.85),at(t,2.1),t?'panel-2':'ink-3',1.2);
      ruleLine(c,at(-1.1,t),at(2.1,t),t?'panel-2':'ink-3',1.2);
    }
    for(const [m,ink] of [[k,'two'],[g,'one']])
      curve(c,series(121,i=>at(Math.cos(i*Math.PI/60),Math.sin(i*Math.PI/60)/Math.sqrt(m))),ink,1.7);
    pointTo(c,at(0,0),at(1,1),'two',3);
    pointTo(c,at(0,0),at(a/10,b/10),'one',2);
    drag(c,at(a/10,b/10),'one',(x,y)=>{
      setRange(fig,0,10*(x-O)/R); setRange(fig,1,10*(191-y)/R);
    });
    residual.forEach((v,i)=>{
      tag(c,'Test '+(i+1)+'   '+num(v,1),w*(i+.5)/2,284,Math.min(w*.45,138),Math.abs(v)<1e-9?'three':'two');
    });
    label(c,hit?'Both tests agree':'Make both differences zero',w/2,320,hit?'three':'ink-strong',14);
    return 'The orange vector is (1, 1). Your input vector is <b>('+num(a/10,1)+', '+num(b/10,1)+')</b>. '+
      'Input pairing minus output pairing on the two basis vectors gives '+residual.map(v=>num(v,1)).join(' and ')+'. '+
      (hit?'Every linear combination now agrees.':'The ellipses are the unit circles for the two rulers.');
  },{format:[v=>num(v/10,1),v=>num(v/10,1)],action:(i,_,[mode])=>{
    const [g,k]=mode.split(',').map(Number);
    const v=i?checkPair(g,k,0,0).wanted:[1,1];
    v.forEach((x,j)=>setRange(fig,j,x*10));
  }});
}
