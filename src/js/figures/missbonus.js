import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, label, tile, ruleLine, curve, pin, handle, setRange } from '../explore.js';

export function interval(x,n,quadratic){
  const center=quadratic?x*x:2/3;
  const leverage=quadratic?(1-x*x)**2+x*x*(1+x*x)/2:1/3+x*x/2;
  const bonus=2*Math.sqrt(leverage/n);
  return {center,bonus,upper:center+bonus,lower:center-bonus};
}
export default function(fig){
  const grip=handle(fig);
  exhibit(fig,288,(c,w,h,[k,u],[mode])=>{
    const x=u/100,n=2**k,q=t=>interval(t,n,mode==='quad'),p=q(x);
    const X=v=>15+(v+1)*(w-30)/2,Y=v=>194-125*v;
    const grid=series(121,i=>i/60-1);
    for(const v of grid){
      const r=q(v);tile(c,X(v)-.2,Y(r.upper),(w-30)/120+.3,250*r.bonus,'one',.12,0);
    }
    label(c,'Two presses  ·  expected yield',w/2,13);
    ruleLine(c,[X(-1),Y(.5)],[X(1),Y(.5)],'two',2,true);
    curve(c,grid.map(v=>[X(v),Y(v*v)]),'three',3);
    curve(c,grid.map(v=>[X(v),Y(q(v).center)]),'one',1.8);
    for(const t of [-1,0,1])pin(c,X(t),Y(t*t),'ink-strong',4);
    ruleLine(c,[X(x),34],[X(x),239],'ink-2',1,true);
    grip(c,[X(x),239],'one',v=>setRange(fig,1,100*(2*(v-15)/(w-30)-1)));
    label(c,'Thin',24,268);label(c,'Medium',w/2,268);label(c,'Thick',w-25,268);
    return n+' repeats per weight · x = '+num(x,2)+' · True '+num(x*x,3)+' · Fitted <b>'+num(p.center,3)+' ± '+num(p.bonus,3)+'</b>. '+(p.upper>=.5?'Try the curved press.':'Take the safe 0.5.')+' '+(Math.abs(p.center-x*x)>p.bonus?'Truth outside the band.':'Truth inside the band.');
  },{format:[k=>String(2**k),u=>num(u/100,2)]});
}
