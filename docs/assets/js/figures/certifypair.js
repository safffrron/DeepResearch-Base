import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { handle, label, ruleLine, setRange, tag, tile } from '../explore.js';

export function certificate(x,l){
  const checks=[Math.max(0,-x),Math.max(0,-l),Math.abs(x+2-l),Math.abs(x*l)];
  return {checks,gap:x<0||l<0?null:(x+2)**2/2-2*l+l*l/2};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,w=>w>=500?282:464,(c,w,h,[raw,m])=>{
    const x=raw/10,l=m/10,{checks,gap}=certificate(x,l);
    const wide=w>=500,cx=wide?w*.25:w/2,X=u=>cx-34+68*u,Y=v=>174-32*v;
    label(c,'Find the certified pair',cx,16,'ink-strong',14);
    tile(c,X(0),Y(4),136,128,'three',.1);
    ruleLine(c,[X(-1),Y(0)],[X(2),Y(0)],'one',1.5);
    ruleLine(c,[X(0),Y(-1)],[X(0),Y(4)],'one',1.5);
    ruleLine(c,[X(-1),Y(1)],[X(2),Y(4)],'two',2);
    for(const t of [-1,0,1,2])label(c,String(t),X(t),222,'ink-3',11);
    for(const t of [0,2,4])label(c,String(t),X(-1)-13,Y(t),'ink-3',11);
    drag(c,[X(x),Y(l)],'one',(u,v)=>{
      setRange(fig,0,10*(u-cx+34)/68);setRange(fig,1,10*(174-v)/32);
    });
    const ox=wide?w*.75:cx,oy=wide?42:253;
    ['Primal','Dual','Stationarity','Slackness'].forEach((s,i)=>{
      const v=checks[i],at=oy+36*i;
      label(c,s,ox-50,at,'ink-2');
      tag(c,num(v,2),ox+51,at,85,v<1e-8?'three':'four',27);
    });
    label(c,gap===null?'Gap unavailable':'Gap   '+num(gap,3),ox,oy+156,'ink-strong',14);
    label(c,'x = '+num(x,1)+'    λ = '+num(l,1),w/2,h-21,'ink-strong',13);
    return checks.every(v=>v<1e-8)?'All four tests pass. The value <b>2</b> is certified.':
      'Failed checks: '+['primal feasibility','dual feasibility','stationarity','complementary slackness'].filter((_,i)=>checks[i]>1e-8).join(', ')+
      '. '+(gap===null?'Both feasibility tests must pass before using the gap.':'Suboptimality is at most '+num(gap,3)+'.');
  },{format:[x=>num(x/10,1),l=>num(l/10,1)],action:i=>{
    const [x,l]=[[10,30],[-10,10],[0,0],[0,20]][i];
    setRange(fig,0,x);setRange(fig,1,l);
  }});
}
