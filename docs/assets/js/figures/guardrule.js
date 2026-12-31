import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,ruleLine,pin,handle,setRange} from '../explore.js';

import {ribbon} from '../explore.js';
export const update=b=>b/(1+b);
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,308,(c,w,h,[t],[mode])=>{
    const [l,u]=mode==='free'?[0,1]:mode==='partial'?[.25,.75]:[.5,.5];
    const b=l+(u-l)*t/100, x=w-49;
    label(c,'Released',38,14);label(c,'Reply',w-27,14);
    [b,0,1].forEach((q,i)=>{
      const y=33+i*48;
      ribbon(c,49,y,x,45+(i?28*b:0),28*q,i?'three':'one',.78);
      ribbon(c,49,y+28*q,x,125+(i?28*(1-b):0),28*(1-q),'ink-3',.27);
      label(c,'ABC'[i],25,y+14,'ink-strong',14);
    });
    label(c,'B',w-24,59+14*b);label(c,'C',w-24,153-14*b);
    const at=p=>18+(w-36)*p;
    label(c,'B if free to choose   '+num(b,3),w/2,180);
    ruleLine(c,[18,204],[w-18,204]);ruleLine(c,[at(l),204],[at(u),204],'one',5);
    drag(c,[at(b),204],'one',x=>setRange(fig,0,u===l?50:100*((x-18)/(w-36)-l)/(u-l)));
    label(c,'A after hearing B   '+num(update(b),3),w/2,239);
    ruleLine(c,[18,265],[w-18,265]);ruleLine(c,[at(update(l)),265],[at(update(u)),265],'three',5);
    pin(c,at(update(b)),265,'three',6);
    label(c,'0',18,287);label(c,'½',w/2,287);label(c,'1',w-18,287);
    return 'P(B reply) = '+num((1+b)/3,3)+'. A’s compatible range is <b>'+num(update(l),3)+' to '+num(update(u),3)+'</b>.';
  });
}
