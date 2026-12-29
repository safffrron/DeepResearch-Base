// Exact base-two logarithms keep even the smallest terms visible.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange } from '../explore.js';

export function term(n,q) {
  const power = n*Math.log2(q) + (n%2?2:0);
  return {power, value:2**power, root:2**(power/n), ratio:n%2?q/4:4*q};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,310,(c,w,h,[n],[rate])=>{
    const q=Number(rate), data=series(17,i=>term(i+1,q)), t=data[n-1];
    const x=j=>22+(w-44)*(j-1)/16;
    const lo=Math.min(-1,...data.map(d=>d.power)), hi=Math.max(3,...data.map(d=>d.power));
    const y=p=>183-134*(p-lo)/(hi-lo);
    label(c,'Term size on a doubling scale',w/2,15,'ink-strong',14);
    ruleLine(c,[x(1),y(0)],[x(17),y(0)],'ink-3',1,true);
    label(c,'1',9,y(0));
    for(const j of [1,5,9,13,17])label(c,String(j),x(j),215);
    curve(c,data.map((v,j)=>[x(j+1),y(v.power)]),'ink-3',1);
    for(const j of [1,2]) {
      const pts=series(j===1?9:8,i=>[x(2*i+j),y(data[2*i+j-1].power)]);
      const ink=j===1?'two':'one';
      curve(c,pts,ink,1.6);
      pts.forEach(p=>pin(c,...p,ink,3.5));
    }
    ruleLine(c,[x(n),y(t.power)],[x(n),196],'ink-strong',1,true);
    drag(c,[x(n),196],'ink-strong',u=>setRange(fig,0,1+16*(u-22)/(w-44)));
    label(c,'Next ratio   ×'+num(t.ratio,3),w/2,244,t.ratio>1?'two':'one',14);
    label(c,'Two steps   ×'+num(q*q,4),w/2,268,'three',14);
    label(c,'Root   '+num(t.root,4)+'    ·    limit '+num(q),w/2,294);
    const buttons=fig.querySelectorAll('.button');
    buttons[0].disabled=n===17;buttons[1].disabled=n>15;
    return 'Term '+n+' is <b>'+Number(t.value.toPrecision(5))+'</b>. Root of order '+n+' is '+num(t.root,4)+'. '+(q<1?'Both coloured subsequences decay.':'The terms fail to approach zero.');
  },{action:(i,[n])=>setRange(fig,0,i===2?1:n+i+1)});
}
