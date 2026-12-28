import {num} from '../kit.js';
import {seq,centred,exhibit} from '../waymarks.js';
import {stroke,spot,scaled} from '../press.js';
export const columns=seq(5,i=>[Math.sin(i*2*Math.PI/5),-Math.cos(i*2*Math.PI/5)]);
export function project(features,t) {
  const v=[0,1].map(i=>features.reduce((s,a,j)=>s+a*columns[j][i],0));
  const dot=columns.map(([x,y])=>v[0]*x+v[1]*y);
  return {v,dot,on:dot.map(x=>x>t)};
}
export default function(fig) {
  exhibit(fig,300,(c,w,h,[k],[mode])=>{
    const active=seq(5,i=>+mode.includes(String(i))),threshold=k/100;
    const {v,dot,on}=project(active,threshold);
    const r=60,x=w/2,y=116;
    columns.forEach(([a,b],i)=>{
      const ink=active[i]?'one':'ink-3';
      stroke(c,[x,y],[x+r*a,y+r*b],ink,active[i]?2.5:1);
      centred(c,String(i+1),x+1.27*r*a,y+1.27*r*b,ink);
    });
    spot(c,x,y,'ink-3',2);
    stroke(c,[x,y],[x+v[0]*r,y+v[1]*r],'two',2,true);
    spot(c,x+v[0]*r,y+v[1]*r,'two',5);
    centred(c,'Feature, dot product and decision',x,215);
    dot.forEach((d,i)=>{
      const u=(i+.5)*w/5;
      centred(c,String(i+1),u,237,active[i]?'one':'ink-3');
      centred(c,num(d),u,258,'ink-2',11);
      centred(c,on[i]?'on':'off',u,280,on[i]!==!!active[i]?'two':'ink-2');
    });
    return 'Active '+active.map((a,i)=>a?i+1:null).filter(Boolean).join(' and ')+'. '+on.filter((a,i)=>a!==!!active[i]).length+' incorrect decisions. A dot product must exceed <b>'+num(threshold)+'</b> to count.';
  },{format:[scaled]});
}
