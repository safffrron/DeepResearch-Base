// Of the last two input axes, keep the line u and discard its perpendicular v.
// The resulting error is rank one with singular value |D v|.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, series, setRange, tag } from '../explore.js';

export function cut(delta,a) {
  const t=Math.PI*a/180, p=Math.cos(t),q=Math.sin(t);
  const s=2+delta, r=2-delta, loss=Math.hypot(s*q,r*p);
  return {p,q,s,r,loss,best:2-Math.abs(delta),dist:Math.abs(q)};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,w=>w>=498?312:532,(c,w,h,[m,a])=>{
    const delta=m/100,{p,q,s,r,loss,best,dist}=cut(delta,a);
    const wide=w>=498, cx=wide?w/4:w/2,cy=122,ox=wide?w*.75:cx,oy=wide?cy:345;
    const input=([x,y])=>[cx+78*x,cy-78*y],output=([x,y])=>[ox+36*s*x,oy-36*r*y];
    const circle=series(97,i=>[Math.cos(i*Math.PI/48),Math.sin(i*Math.PI/48)]);
    const u=[p,q],v=[-q,p],neg=([x,y])=>[-x,-y];
    label(c,'Keep one input line',cx,17,'ink-strong',14);
    label(c,'Image of the circle',ox,oy-105,'ink-strong',14);
    for(const f of [input,output]) {
      ruleLine(c,f([-1,0]),f([1,0]),'ink-3',1,true);ruleLine(c,f([0,-1]),f([0,1]),'ink-3',1,true);
      curve(c,circle.map(f),'ink-3',1.3);
      ruleLine(c,f(neg(u)),f(u),'one',2.6);
      pointTo(c,f([0,0]),f(v),'two',2.2);
    }
    // Spokes connect each original image with its rank-one replacement.
    for(let j=0;j<96;j+=6) {
      const z=circle[j],w=p*z[0]+q*z[1],to=output([p*w,q*w]);
      ruleLine(c,output(z),to,'two',.8,true);
      pin(c,...to,'one',2.6);
    }
    drag(c,input(u),'one',(x,y)=>setRange(fig,1,Math.atan2(cy-y,x-cx)*180/Math.PI));
    tag(c,'Error   '+num(loss,3),w/2-57,h-65,108,'two');
    tag(c,'Best   '+num(best,3),w/2+57,h-65,108,'three');
    label(c,'Projector distance from 0°   '+num(dist,3),w/2,h-22,'one');
    return 'The last two stretches are '+num(s,2)+' and '+num(r,2)+'. Excess squared error <b>'+num(Math.max(0,loss*loss-best*best),5)+'</b>. '+
      (m===0?'Every line ties. The projector onto the entire pair stays fixed.':loss-best<1e-10?'This line wins. Reverse the split without turning it.':'The winning line is at '+(m>0?'0':'90')+'°.');
  },{format:[x=>num(x/100,2),x=>x+'°'],action:(i,[m])=>{
    if(i===0)setRange(fig,0,0);
    if(i===1)setRange(fig,0,-m||1);
    if(i===2)setRange(fig,1,m<0?90:0);
    if(i===3)setRange(fig,1,90);
  }});
}
