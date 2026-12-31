import {exhibit} from '../waymarks.js';
import {label,pin,tile} from '../explore.js';

export function block(rule,i){
  const a=i%2,b=(i>>1)%2;
  if(rule==='next')return [a,a];
  if(rule==='parity')return [a^b^1,a,b,1];
  return [a?b:1-b,a,a?b:null,a?null:1-b];
}
export default function(fig){
  let locked=0,show=true,rule;
  exhibit(fig,300,(c,w,h,[],[mode])=>{
    if(rule!==mode){locked=0;show=true;rule=mode}
    label(c,'Guess      ·      Later hats inspected',w/2,17);
    let start=1;
    for(let i=0;i<=Math.min(4,locked);i++){
      const [guess,...hats]=block(mode,i),y=50+43*i,done=i<locked;
      const step=Math.min((w-100)/3,43),x=w/2-step*2;
      const dot=(x,v)=>v?tile(c,x-6,y-6,12,12,'two'):pin(c,x,y,'one',6);
      label(c,'#'+start,x-26,y,'ink-2',11);
      if(done||show){
        dot(x,done?1-guess:guess);
        if(done)label(c,'×',x+16,y,'four',17);
        const u=x+step;
        tile(c,u-13,y-14,(hats.length-1)*step+26,28,'one',.08);
        hats.forEach((v,j)=>{if(v!==null)dot(u+j*step,v);else label(c,'·',u+j*step,y)});
        label(c,done?'fixed':'guess',w-23,y,done?'three':'ink-2',11);
      }else label(c,'Ready to inspect',w/2,y);
      start+=1+hats.length;
    }
    label(c,locked+' permanent errors',w/2,270,'four',14);
    const btn=fig.querySelectorAll('.button');btn[0].disabled=show||locked===5;btn[1].disabled=!show||locked===5;
    const how=mode==='branch'?'Blue first means copy the third, red first means copy the second. A small grey mark is unqueried.':mode==='next'?'Copy the next visible colour.':'Guess red for an odd number of reds in the next three.';
    return how+' '+(locked===5?'Five blocks shown. The construction continues indefinitely.':show?'Predicted <b>'+(block(mode,locked)[0]?'red':'blue')+'</b>. Force the opposite.':'Inspect the next block.');
  },{action:i=>{if(i===1)locked++;if(i===2)locked=0;show=i!==1}});
}
