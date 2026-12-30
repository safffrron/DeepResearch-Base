import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, label, pin, ruleLine, tag, tile, curve, handle, setRange } from '../explore.js';

export function deal(delay,g){
  return {old:.6/(1-g),new:g**delay/(1-g),threshold:.6**(1/delay)};
}
export default function(fig){
  const grip=handle(fig);
  exhibit(fig,288,(c,w,h,[d,v])=>{
    const g=v/100,a=deal(d,g),dx=(w-20)/16;
    label(c,'First sixteen mornings',w/2,13);
    for(let i=0;i<16;i++)for(let j=0;j<2;j++){
      const paid=j?Number(i>=d):.6;
      tile(c,10+i*dx,30+j*24,dx-2,19,j?'two':'one',.08);
      if(paid)tile(c,10+i*dx,30+j*24,dx-2,19,j?'two':'one',paid*(g**i));
    }
    const X=x=>14+x*(w-28),Y=y=>213-102*y;
    label(c,'Value × (1 − discount)',w/2,97,'ink-2',11);
    ruleLine(c,[X(0),Y(.6)],[X(1),Y(.6)],'one',2);
    curve(c,series(151,i=>[X(i/150),Y((i/150)**d)]),'two',2.3);
    pin(c,X(a.threshold),Y(.6),'three',4.7);
    ruleLine(c,[X(g),Y(0)],[X(g),Y(1)],'ink-3',1,true);
    grip(c,[X(g),Y(g**d)],'two',x=>setRange(fig,1,100*(x-14)/(w-28)));
    tag(c,'Old   '+num(a.old,2),w*.25,255,Math.min(132,w*.46));
    tag(c,'New   '+num(a.new,2),w*.75,255,Math.min(132,w*.46),'two');
    return d+' unpaid mornings · γ '+num(g,2)+' · Switch at <b>'+num(a.threshold,4)+'</b> · Discounted winner <b>'+(a.new>a.old?'new':a.new<a.old?'old':'tie')+'</b>. Long-run averages 0.6 and 1.';
  },{format:[String,x=>num(x/100,2)]});
}
