import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,ruleLine,pin} from '../explore.js';

import {randomFrom} from '../maze.js';
export function paired(seed,rho,n){
  const rand=randomFrom(seed);
  const normal=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*Math.PI*rand());
  return series(n,()=>{
    const z=.2*Math.sqrt(rho)*normal(),s=.2*Math.sqrt(1-rho);
    return [z+s*normal(),z+s*normal()];
  });
}
export const width90=rho=>1.645*.2*Math.sqrt((1+rho)/2);
export function score(points,h){
  return points.filter(([x,y])=>Math.abs(x+y)<=2*h).length;
}
export default function(fig){
  let stage=0,batch=1,total=0,width=0;
  const input=fig.querySelector('input'),buttons=fig.querySelectorAll('.button');
  exhibit(fig,320,(c,w,h,[H],[R])=>{
    const half=H/100,rho=+R/100,revealed=stage===2;
    const a=paired((revealed?'audit ':'practice ')+batch,rho,200);
    const b=Math.max(.57,...a.flat().map(Math.abs))+.02;
    const side=Math.min(181,w-56),L=(w-side)/2;
    const X=x=>w/2+x*side/(2*b),Y=y=>124-y*side/(2*b);
    label(c,(revealed?'Scored jobs':'Practice only')+'   ·   batch '+batch,w/2,14);
    c.save();c.beginPath();c.rect(L,124-side/2,side,side);c.clip();
    for(const d of [-1,1])ruleLine(c,[X(-b),Y(b+d*2*half)],[X(b),Y(-b+d*2*half)],'three',1.4);
    c.globalAlpha=.10;ruleLine(c,[X(-b),Y(b)],[X(b),Y(-b)],'three',Math.SQRT2*side*half/b);c.globalAlpha=1;
    ruleLine(c,[L,124],[w-L,124]);ruleLine(c,[w/2,Y(-b)],[w/2,Y(b)]);
    for(const [x,y] of a)pin(c,X(x),Y(y),!revealed?'ink-3':Math.abs(x+y)<=2*half?'three':'four',revealed?2.2:1.7);
    c.restore();
    label(c,'B',L-14,124);label(c,'A',w-L+14,124);
    label(c,'16 device-hours   ·   '+num(16*Math.exp(-half))+' to '+num(16*Math.exp(half)),w/2,235);
    label(c,['Choose your range','Locked   ·   ready to reveal',score(a,half)+' of 200 covered'][stage],w/2,266,'one',14);
    const done=batch-1+(+revealed);
    label(c,done?'Overall   '+num(total/(2*done),1)+'%   ·   width '+num(width/done,3):'Target   90% coverage',w/2,296);
    input.disabled=!!stage;
    fig.querySelectorAll('.seg button').forEach(b=>b.disabled=!!stage);
    buttons.forEach((b,i)=>b.disabled=i!==stage);
    return (revealed?'This batch <b>'+num(score(a,half)/2,1)+'%</b>. Model 90% log half-width '+num(width90(rho),3)+'.':stage?'Interval fixed. Reveal the unseen sample.':'Axes show log errors of A and B. The green strip covers the job.')+' Log width '+num(2*half,2)+'.';
  },{format:[x=>num(x/100)],action:(i,[H],[R])=>{
    if(i!==stage)return;
    if(i===1){total+=score(paired('audit '+batch,+R/100,200),H/100);width+=2*H/100}
    if(i===2)batch++;
    stage=(stage+1)%3;
  }});
}
