// A different generator of a complex line must give the same foot.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, series, setRange, tag } from '../explore.js';

export const mul=([x,y],[u,v])=>[x*u-y*v,x*v+y*u];
export function phase(a,mode) {
  const r=a*Math.PI/180, u=[Math.cos(r),Math.sin(r)];
  const coefficient=mode==='fixed'?[1.5,-.5]:mul([u[0],-u[1]],[1.5,-.5]);
  const foot=mul(u,coefficient);
  const den=mul(u,u);
  return {u,den,coefficient,foot,error:Math.hypot(3-2*foot[0],-1-2*foot[1])};
}
const show=([x,y])=>num(Math.abs(x)<1e-10?0:x,2)+(y<-.0001?' − ':' + ')+num(Math.abs(y),2)+'i';

export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,w=>w>=515?264:385,(c,w,h,[a],[mode])=>{
    const {u,den,coefficient,foot,error}=phase(a,mode);
    const wide=w>=515, bad=mode==='plain';
    function dial(j,title,p,r,ink) {
      const x=wide?w*(2*j+1)/6:j===0?w/2:w*(2*j-1)/4;
      const y=wide?106:j===0?93:257,R=wide?61:j===0?57:Math.min(49,w/4-11);
      label(c,title,x,y-R-21,'ink-strong',13);
      const to=([u,v])=>[x+R*u/r,y-R*v/r];
      ruleLine(c,[x-R-4,y],[x+R+4,y]); ruleLine(c,[x,y-R-4],[x,y+R+4]);
      curve(c,series(101,i=>[x+R*Math.cos(i*Math.PI/50),y+R*Math.sin(i*Math.PI/50)]),'ink-3',1);
      if(!bad&&j===2)pin(c,...to([1.5,-.5]),'ink-strong',5.6);
      pointTo(c,[x,y],to(p),ink,2);
      if(j===0)drag(c,to(p),ink,(px,py)=>setRange(fig,0,Math.atan2(y-py,px-x)*180/Math.PI));
      else pin(c,...to(p),ink,3.5);
      label(c,show(p),x,y+R+19,ink,11);
    }
    dial(0,'First entry of u',u,1,'one');
    dial(1,bad?'First square':'Coefficient',bad?den:coefficient,bad?1:2,'two');
    dial(2,bad?'Second square':'First entry of p',bad?den.map(t=>-t):foot,bad?1:2,bad||error>1e-7?'four':'three');
    tag(c,bad?'uᵀu = 0   ·   no quotient':'|u* (x − p)|   '+num(error,3),w/2,h-25,205,bad||error>1e-7?'four':'three');
    return bad?'The two squares cancel at every phase. There is <b>no division by uᵀu</b> here.':
      'The coefficient is '+show(coefficient)+'. The projected candidate has entries <b>'+show(foot)+'</b> and <b>'+show([-foot[1],foot[0]])+'</b>. '+
      (error<1e-7?'The residual is perpendicular to the line.':'The residual still has a component along the line.');
  },{format:[a=>a+'°'],action:i=>setRange(fig,0,[0,90,180][i])});
}
