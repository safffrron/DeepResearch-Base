// Residual plane for A = [[1,c],[0,1]], b = e2. Interpolate between the first
// iterate and either second iterate. Round only the final stored candidate.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { handle, label, pin, pointTo, ruleLine, setRange, tag } from '../explore.js';

export function restart(c,t,drop,round) {
  const mv=([x,y])=>[x+c*y,y],res=x=>[-mv(x)[0],1-x[1]];
  const x1=[0,1/(1+c*c)],r1=res(x1),d=mv(r1);
  const a=(r1[0]*d[0]+r1[1]*d[1])/(d[0]**2+d[1]**2);
  const x2=x1.map((v,j)=>v+a*r1[j]),r2=res(x2);
  const predicted=r1.map((v,j)=>(1-t)*v+t*(drop?r2[j]:0));
  const x=x1.map((v,j)=>(1-t)*v+t*(drop?x2:[-c,1])[j]);
  const stored=round?x.map(v=>Math.round(10*v)/10):x;
  return {a,r1,r2,predicted,stored,trueR:res(stored)};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,363,(ctx,w,h,[m,raw],[mode,storage])=>{
    const c=m/100,t=raw/100, drop=mode==='drop';
    const {a,r1,r2,predicted,stored,trueR}=restart(c,t,drop,storage==='round');
    const R=Math.min(177,(w-40)/1.28),x=w/2+.29*R, y=213;
    const P=([u,v])=>[x+R*u,y-R*v];
    label(ctx,'Can you reach zero residual?',w/2,15,'ink-strong',14);
    ruleLine(ctx,P([-.88,0]),P([.26,0]));ruleLine(ctx,P([0,-.23]),P([0,1.03]));
    const O=P([0,0]),B=P([0,1]),F=P(r1),D=P(r2);
    pointTo(ctx,B,F,'ink-3',1.8);
    pin(ctx,...B,'ink-3',4);label(ctx,'Start',B[0]+25,B[1]);
    label(ctx,'1',F[0]-14,F[1]-9,'ink-2');
    ruleLine(ctx,F,O,'three',drop?1.5:3,drop);
    ruleLine(ctx,F,D,'two',drop?3:1.5,!drop);
    pin(ctx,...F,'ink-strong',3);pin(ctx,...O,'three',5);pin(ctx,...D,'two',5);
    const u=P(predicted),v=P(trueR),end=drop?D:O;
    if(storage==='round'){
      ruleLine(ctx,u,v,'four',1.5);pin(ctx,...v,'four',4);
    }
    drag(ctx,u,'one',(px,py)=>{
      const dx=end[0]-F[0],dy=end[1]-F[1];
      setRange(fig,1,100*((px-F[0])*dx+(py-F[1])*dy)/(dx*dx+dy*dy));
    });
    tag(ctx,'Keep   0',w/2-58,275,109,'three');
    tag(ctx,'Drop   '+num(Math.hypot(...r2),3),w/2+58,275,109,'two');
    label(ctx,'Predicted norm   '+num(Math.hypot(...predicted),5),w/2,312,'one');
    label(ctx,'Recomputed norm   '+num(Math.hypot(...trueR),5),w/2,336,storage==='round'?'four':'ink-strong');
    return 'Stored x = ('+stored.map(v=>num(v,4)).join(', ')+'). The restarted line minimiser is α = '+num(a,5)+
      '. Fresh residual <b>('+trueR.map(v=>num(v,4)).join(', ')+')</b>.';
  },{format:[c=>num(c/100,2),t=>t+'%'],action:i=>{
    if(i<2)setRange(fig,1,100*i);
    else {setRange(fig,0,i===2?100:104);setRange(fig,1,100)}
  }});
}
