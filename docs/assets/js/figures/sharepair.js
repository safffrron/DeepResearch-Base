// The point in the (A12,A21) plane can move only along its parameter direction.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, setRange, tag } from '../explore.js';

export function entry(t,kind) {
  const [u,v]={first:[1,0],second:[0,1],shared:[1,1],skew:[1,-1],unit:[Math.SQRT1_2,Math.SQRT1_2]}[kind];
  return {u,v,a:u*t,b:v*t,cost:13-6*(u+v)*t,rate:-6*(u+v)};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,w=>w>=485?297:460,(c,w,h,[raw],[kind])=>{
    const wide=w>=485, t=raw/10,{u,v,a,b,cost,rate}=entry(t,kind);
    const cx=wide?w/4:w/2,y=127,R=80,pt=(x,z)=>[cx+x*R,y-z*R];
    label(c,'Off-diagonal entries',cx,18,'ink-strong',14);
    for(let j=-3;j<=3;j++){
      const m=j*.5;
      ruleLine(c,pt(Math.max(-1,m-1),Math.min(1,m+1)),pt(Math.min(1,m+1),Math.max(-1,m-1)),'panel-2',2);
    }
    ruleLine(c,pt(-1.12,0),pt(1.12,0));ruleLine(c,pt(0,-1.12),pt(0,1.12));
    label(c,'A₁₂',cx+102,y+13);label(c,'A₂₁',cx-25,y-86);
    pointTo(c,[cx,y],pt(-.55,-.55),'two',2.8);
    ruleLine(c,pt(-u,-v),pt(u,v),'one',1.6,true);
    drag(c,pt(a,b),'one',(x,z)=>setRange(fig,0,10*((x-cx)*u+(y-z)*v)/(R*(u*u+v*v))));
    const x=wide?w*.75:cx, y0=wide?41:241;
    label(c,'The same step in A',x,y0,'ink-strong',14);
    [1,a,b,1].forEach((val,j)=>{
      const active=(j===1&&u)||(j===2&&v);
      tag(c,num(val,2),x+(j%2?38:-38),y0+37+Math.floor(j/2)*37,68,active?'one':'ink-2');
    });
    label(c,'xᵀAx = '+num(cost,3),x,y0+116,'ink-strong',14);
    tag(c,'Slope   '+num(rate,3),x,y0+152,145,'two');
    label(c,'Parameter step length   '+num(Math.hypot(u,v),3),cx,245+(wide?0:191),'ink-2');
    return 'A unit increase in t moves the pair by ('+num(u,3)+', '+num(v,3)+'). The two contributions are '+
      num(-6*u,3)+' and '+num(-6*v,3)+'. Their sum is <b>'+num(rate,3)+'</b>.';
  },{format:[t=>num(t/10,1)],action:i=>setRange(fig,0,[-10,0,10][i])});
}
