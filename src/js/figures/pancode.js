import {exhibit} from '../waymarks.js';
import {label,series,handle,setRange,tile} from '../explore.js';

import {ROWS} from './coinscale.js';
export function plan(mode){
  const columns=ROWS.map(s=>Array.from(s,t=>t==='L'?1:t==='R'?-1:0));
  if(mode==='flip')columns[2][0]=-1;
  if(mode==='swap')[columns[0][0],columns[4][0]]=[columns[4][0],columns[0][0]];
  const baseline=series(3,i=>10*columns.reduce((a,t)=>a+t[i],0));
  const cases=columns.flatMap((row,j)=>[1,-1].map(d=>{
    const mass=row.map((x,i)=>baseline[i]+x*d);
    return {j,d,mass,code:mass.map(x=>x===0?'–':x>0?'L':'R').join('')};
  }));
  const distinct=new Set(cases.map(a=>a.code)).size;
  return {columns,baseline,cases,distinct};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,295,(c,w,h,[n],[mode,D])=>{
    const {columns,cases,distinct}=plan(mode), s=Math.min(39,(w-12)/12),X=i=>w/2+(i-5.5)*s;
    const a=cases.find(o=>o.j===n-1&&o.d===+D),matches=cases.filter(b=>b.code===a.code);
    columns.forEach((row,i)=>{
      if(n===i+1)tile(c,X(i)-s/2,4,s,127,'three',.2);
      label(c,String(i+1),X(i),18,'ink-2',11);
      row.forEach((v,k)=>{
        const y=47+32*k,ink=v>0?'one':v<0?'two':'ink-3';
        tile(c,X(i)-s/2+1,y-14,s-2,28,ink,v?.16:.05);
        label(c,v>0?'L':v<0?'R':'–',X(i),y,ink);
      });
    });
    drag(c,[X(n-1),149],'three',x=>setRange(fig,0,6.5+(x-w/2)/s));
    label(c,'Mass differences   '+a.mass.join('   /   '),w/2,181);
    label(c,'Observed   '+a.code,w/2,209,'ink-strong',15);
    const group=matches.map(o=>String(o.j+1)+(o.d>0?'+':'−'));
    label(c,'Possible   '+group.join('   '),w/2,239,matches.length===1?'three':'four');
    label(c,distinct+' distinct readings for 24 cases',w/2,272);
    fig.querySelector('.button').disabled=distinct===24;
    return '<b>'+a.code+'</b> leaves '+matches.length+' possible case'+(matches.length===1?'':'s')+'. A plus denotes heavy and a minus light.';
  },{action:(i,[n],[m,D])=>{
    const {cases}=plan(m);
    for(let k=1;k<=12;k++){
      const j=(n+k-1)%12,a=cases.find(o=>o.j===j&&o.d===+D);
      if(cases.filter(o=>o.code===a.code).length>1){setRange(fig,0,j+1);break}
    }
  }});
}
