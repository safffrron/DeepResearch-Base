// The conditioning line is a limit of thin strips. Its LENGTH becomes the normaliser.
import { color, num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, setRange, tag } from '../explore.js';

export function slice(t,h,fixedX) {
  const lo=fixedX?t:0,hi=fixedX?1:t,len=hi-lo;
  return {lo,hi,len,density:1/len,marginal:2*len,prob:Math.max(0,len-h)/len};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,w=>w>=498?306:467,(c,w,h,[cut,offset],[axis])=>{
    const fixed=axis==='x',t=cut/100,d=offset/100,{lo,hi,density,prob,marginal}=slice(t,d,fixed);
    const wide=w>=498,cx=wide?w/4:w/2,x=cx-88,X=u=>x+176*u,Y=v=>211-176*v;
    label(c,'Where can the pair land?',cx,14,'ink-strong',14);
    const P=(u,v)=>[X(u),Y(v)];
    function region(a,ink){
      curve(c,[P(0,a),P(0,1),P(1-a,1),P(0,a)],ink,1.4);
      c.fillStyle=color(ink);c.save();c.globalAlpha=.11;c.fill();c.restore();
    }
    ruleLine(c,P(0,0),P(1,0));ruleLine(c,P(1,0),P(1,1));
    region(0,'one');region(d,'three');
    label(c,'y',X(0)-14,Y(.5));label(c,'x',X(.5),Y(0)+18);
    const pos=u=>fixed?P(t,u):P(u,t);
    ruleLine(c,pos(lo),pos(hi),'two',4);
    if(prob>0)ruleLine(c,pos(fixed?lo+d:lo),pos(fixed?hi:hi-d),'three',4);
    pin(c,X(t),Y(t),'two',4);
    drag(c,fixed?pos(1):pos(0),'one',(u,v)=>setRange(fig,0,100*(fixed?(u-x)/176:(211-v)/176)));
    const ox=wide?w*.75:cx,oy=wide?46:263;
    label(c,(fixed?'Y given X':'X given Y')+' = '+num(t,2),ox,oy,'ink-strong',14);
    const U=z=>ox+(z-.5)*184;
    ruleLine(c,[U(0),oy+39],[U(1),oy+39]);
    ruleLine(c,[U(lo),oy+39],[U(hi),oy+39],'two',6);
    if(prob>0)ruleLine(c,[U(fixed?lo+d:lo),oy+39],[U(fixed?hi:hi-d),oy+39],'three',6);
    for (const j of [0,.5,1])label(c,String(j),U(j),oy+57,'ink-3',11);
    label(c,'Length   '+num(hi-lo,2)+'     Height   '+num(density,2),ox,oy+88,'ink-2');
    tag(c,'P(gap > '+num(d,2)+')   '+num(prob,3),ox,oy+125,183,'three');
    label(c,'Marginal density   '+num(marginal,2),w/2,h-24,'one',13);
    return 'Uniform between '+num(lo,2)+' and '+num(hi,2)+'. The conditional chance of Y − X > '+num(d,2)+' is <b>'+num(prob,4)+
      '</b>. Before conditioning, the green triangle has probability '+num((1-d)**2,4)+'.';
  },{format:[u=>num(u/100,2),d=>num(d/100,2)],action:i=>setRange(fig,0,[20,50,80][i])});
}
