import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, series, setRange, tag, tile } from '../explore.js';

export function projection(x,eta) {
  const g=x+2,raw=x-eta*g,step=Math.max(0,raw);
  return {g,raw,step,mapping:(x-step)/eta};
}
export default function(fig){
  const drag=handle(fig);
  // A quarter step can land between slider ticks. Retain that exact iterate,
  // and let arrow keys move by one tenth even on the finer storage grid.
  const input=fig.querySelector('input');
  input.addEventListener('keydown',event=>{
    const direction={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[event.key];
    if(direction){event.preventDefault();setRange(fig,0,Math.round(+input.value)+direction)}
  });
  exhibit(fig,307,(c,w,h,[raw],[e])=>{
    const x=raw/10,eta=+e,{g,raw:trial,step,mapping}=projection(x,eta);
    const X=t=>w/2+t*(w-38)/4,Y=t=>157-14*(t+2)**2/2;
    label(c,'Feasible points lie to the right',w/2,15,'ink-strong',14);
    tile(c,w/2,33,w/2-6,127,'three',.09);
    ruleLine(c,[w/2,29],[w/2,225],'three',1.5,true);
    curve(c,series(121,i=>[X(i/30-2),Y(i/30-2)]),'ink-2',2);
    for(const t of [-2,-1,0,1,2])label(c,String(t),X(t),173,'ink-2',11);
    ruleLine(c,[X(x),Y(x)],[X(x),195],'one',1,true);
    drag(c,[X(x),Y(x)],'one',u=>setRange(fig,0,Math.round((u-w/2)*40/(w-38))));
    pointTo(c,[X(x),195],[X(trial),195],'two',2.4);pin(c,X(trial),195,'two',4);
    if(step!==trial)pointTo(c,[X(trial),218],[X(step),218],'three',2.4);
    pin(c,X(step),218,'three',4);pin(c,X(step),Y(step),'three',3.5);
    tag(c,'Gradient   '+num(g,3),w/2-57,260,109,'two');
    tag(c,'Mapping   '+num(mapping,2),w/2+57,260,109,'three');
    label(c,step===x?'Fixed point':'Move to x = '+num(step,3),w/2,290,'ink-strong',12);
    return 'Unconstrained trial '+num(trial,3)+', projected point <b>'+num(step,3)+'</b>. The ordinary slope is '+num(g,2)+
      ' and the projected gradient mapping is '+num(mapping,3)+'.';
  },{format:[x=>String(x/10)],action:(i,[n],[e])=>{
    const x=projection(n/10,+e).step;
    if(i===0)setRange(fig,0,10*x);
    else setRange(fig,0,i===1?0:20);
  }});
}
