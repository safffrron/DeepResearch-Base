import {num,color} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,ruleLine,curve,pin,handle,setRange} from '../explore.js';

export function sprint(v,mode){
  const a=1/v,radial=mode==='radial',alpha=radial?0:Math.acos(a);
  const len=radial?1-a:Math.sqrt(1-a*a),dir=mode==='known'?-1:1;
  const arc=Math.PI+dir*alpha;
  return {len,arc,dir,alpha,a,gap:arc-v*len};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,312,(c,w,h,[speed,t],[plan])=>{
    const v=speed/100,{len,arc,dir,alpha,a,gap}=sprint(v,plan);
    const R=Math.min(95,w/2-24),X=w/2,Y=115,P=(r,b)=>[X+r*R*Math.cos(b),Y-r*R*Math.sin(b)];
    for(const r of [1,a]){
      c.beginPath();c.arc(X,Y,R*r,0,7);c.strokeStyle=color('ink-3');c.lineWidth=1;c.stroke();
    }
    const time=len*t/100, d=P(a,0),exit=P(1,alpha);
    ruleLine(c,d,exit,'two',1.5,true);
    const track=q=>series(121,i=>P(1.07,Math.PI+dir*q*i/120));
    c.globalAlpha=.27;curve(c,track(arc),'four',4);c.globalAlpha=1;
    const path=track(Math.min(arc,v*time));
    curve(c,path,'four',3);pin(c,...path.at(-1),'four',7);
    const duck=d.map((x,i)=>x+(exit[i]-x)*t/100);
    ruleLine(c,d,duck,'two',3);
    pin(c,...exit,'ink-strong',4);pin(c,...duck,'two',7);
    label(c,'Duck   '+num(len,3)+'     Fox   '+num(arc/v,3),X,239);
    ruleLine(c,[18,267],[w-18,267]);
    drag(c,[18+(w-36)*t/100,267],'one',x=>setRange(fig,1,100*(x-18)/(w-36)));
    label(c,'Time   '+num(time,3),X,294);
    return 'In this replay <b>'+(gap>0?'the duck':'the fox')+' arrives first</b>. Fox travel budget minus route length is '+num(-gap,4)+' at landing.';
  },{format:[x=>num(x/100),x=>x+'%'],action:i=>setRange(fig,1,i*100)});
}
