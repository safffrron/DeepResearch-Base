// All P_s have the x axis as their image. Their null directions differ.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, setRange } from '../explore.js';

export const project = ([x,y],s)=>[x+s*y,0];
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,281,(c,w,h,[t])=>{
    const s=t/10, b=[0,1], q=project(b,s), R=Math.min(103,(w-30)/4);
    const X=x=>w/2+x*R, y=176, height=y-R;
    label(c,'Same line, different directions',w/2,15,'ink-strong',14);
    for (let i=-8;i<=8;i++) {
      const v=i/2;
      if(i===0)continue;
      ruleLine(c,[X(v),height],[X(v+s),y],'ink-3',.7,true);
    }
    ruleLine(c,[8,y],[w-8,y],'ink-2',1.7);
    ruleLine(c,[X(0),height],[X(0),y],'three',2.5);
    curve(c,[[X(0)+10,y],[X(0)+10,y-10],[X(0),y-10]],'three',1.5);
    ruleLine(c,[X(0),height],[X(q[0]),y],'one',2.6);
    pin(c,X(0),height,'ink-strong',4);
    label(c,'b = (0, 1)',X(0),height-18);
    drag(c,[X(s),y],'one',x=>setRange(fig,0,10*(x-X(0))/R));
    label(c,'Nearest   1',w*.25,209,'three');
    label(c,'Chosen   '+num(Math.hypot(1,s),3),w*.75,209,'one');
    label(c,'Residual squared   1 + '+num(s*s,2),w/2,251,'ink-strong',14);
    return 'First projection <b>('+num(s,1)+', 0)</b>. A second application leaves it fixed. '+
      (s===0?'The residual is perpendicular to the line.':'Sliding back to the origin cuts the squared error by '+num(s*s)+'.');
  },{format:[x=>num(x/10,1)],action:i=>setRange(fig,0,i?10:0)});
}
