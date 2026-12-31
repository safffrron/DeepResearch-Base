import {num,color} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,pin} from '../explore.js';

import {randomFrom} from '../maze.js';
export const predictions=r=>[r*r,2*Math.asin(r)/Math.PI,r];
export const radius=(i,u)=>[Math.sqrt(u),Math.sin(u*Math.PI/2),u][i];
export function needed(r){
  const a=predictions(r).sort((x,y)=>x-y);
  return Math.ceil(2*Math.log(40)/Math.min(a[1]-a[0],a[2]-a[1])**2);
}
export default function(fig){
  const names=['Area','Endpoints','Radius'];
  let seed=1,answer=null,rule,dots;
  const fresh=()=>{
    const r=randomFrom('hidden disc '+seed++);
    rule=Math.floor(3*r());answer=null;
    dots=series(667,()=>[radius(rule,r()),2*Math.PI*r()]);
  };
  fresh();
  exhibit(fig,320,(c,w,h,[],[N,cut])=>{
    const t=cut==='half'?.5:1/3,x=w/2,y=104,R=89;
    for(const [r,ink] of [[1,'ink-3'],[t,'one']]){
      c.beginPath();c.arc(x,y,R*r,0,Math.PI*2);c.lineWidth=1.4;c.strokeStyle=color(ink);c.stroke();
    }
    let count=0;
    for(const [d,a] of dots.slice(0,+N)){
      if(d<=t)count++;
      pin(c,x+R*d*Math.cos(a),y+R*d*Math.sin(a),d<=t?'one':'ink-3',+N>160?1.5:2.6);
    }
    label(c,count+' / '+N+' inside    ·    '+num(count/N,3),x,217,'one',14);
    predictions(t).forEach((p,i)=>{
      label(c,names[i],w*(1+2*i)/6,249);
      label(c,num(p,3),w*(1+2*i)/6,267,answer!==null&&i===rule?'three':'ink-strong');
    });
    label(c,answer===null?'Choose the sampler':(rule===answer?'Correct':'Actual rule')+'   ·   '+names[rule],x,300,answer===null?'ink-2':rule===answer?'three':'two');
    return '<b>'+count+'</b> inside. '+(answer===null?'Which predicted fraction is closest?':'You chose '+names[answer]+'. The bag used <b>'+names[rule]+'</b>.')+' Fixed-radius 5% bound at '+needed(t)+' draws.';
  },{action:i=>{if(i===3)fresh();else answer=i}});
}
