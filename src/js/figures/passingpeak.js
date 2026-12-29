// Plot the difference quotient itself. Vertical and horizontal scales are explicit.
import { color, num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, setRange, tag } from '../explore.js';

export function tent(k,x,repair) {
  const s=2**-k,H=repair?1:1/s;
  return {s,H,value:H*Math.max(0,1-Math.abs(x/s-2)),area:H*s};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,357,(c,w,h,[k,probe],[mode])=>{
    const repair=mode==='bounded', x=probe/1024, {s,H,value,area}=tent(k,x,repair);
    const X=t=>19+(w-38)*t,Y=y=>142-87*y/H;
    label(c,'Difference quotient on [0, 1]',w/2,15,'ink-strong',14);
    label(c,'Peak height   '+H,w/2,36,'two');
    ruleLine(c,[X(0),142],[X(1),142]);
    for(const t of [0,.25,.5,.75,1]){
      ruleLine(c,[X(t),142],[X(t),148]);label(c,String(t),X(t),162,'ink-3',11);
    }
    const spike=(p,q)=>{
      const t=[[p(1),q(0)],[p(2),q(1)],[p(3),q(0)]];
      curve(c,t,'two',2);c.save();c.fillStyle=color('two');c.globalAlpha=.15;c.fill();c.restore();
    };
    spike(t=>X(s*t),t=>Y(H*t));
    ruleLine(c,[X(x),51],[X(x),142],'one',1.3,true);
    pin(c,X(x),Y(value),'one',4);
    drag(c,[X(x),142],'one',u=>setRange(fig,1,1024*(u-19)/(w-38)));
    const Z=u=>w*(.5+.33*(u-2));
    for(const t of [1,3])ruleLine(c,[X(s*t),173],[Z(t),212],'ink-3',1,true);
    label(c,'Magnified support',w/2,197,'ink-strong',12);
    ruleLine(c,[Z(1),272],[Z(3),272]);
    spike(Z,t=>272-53*t);
    if(x>=s&&x<=3*s)pin(c,Z(x/s),272-53*value/H,'one',4);
    for(const t of [1,2,3])label(c,num(t*s,4),Z(t),288,'ink-2',11);
    tag(c,'Probe   '+num(value,2),w/2-58,327,111,'one');
    tag(c,'Area   '+num(area,4),w/2+58,327,111,'two');
    return 'The tent spans '+num(s,5)+' to '+num(3*s,5)+'. Its width is '+num(2*s,5)+' and its height is '+H+
      '. '+(value===0?'Your fixed point sees zero.':'Your point is inside the tent.')+' Integral <b>'+num(area,6)+'</b>.';
  },{format:[k=>'1/'+2**k,n=>num(n/1024,4)],action:(i,[k])=>{
    if(i===0)setRange(fig,1,2048/2**k);
    else setRange(fig,0,i===1?Math.min(9,k+1):2);
  }});
}
