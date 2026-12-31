import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine} from '../explore.js';

const a=2**24;
export function calculation(group,data,exact){
  const round=exact?x=>x:Math.fround,b=data?3:1;
  const input=[a,b,-a,1],pairs=group?[[0,2],[1,3]]:[[0,1],[2,3]];
  const middle=pairs.map(([i,j])=>round(input[i]+input[j]));
  return {input,pairs,middle,value:round(middle[0]+middle[1]),truth:b+1};
}
const text=x=>Math.abs(x)<10?String(x):(x<0?'−':'')+'2²⁴'+(Math.abs(x)===a?'':x>0?' + '+(x-a):' + '+(x+a));

export default function(fig){
  exhibit(fig,316,(c,w,h,[],[key,d,format])=>{
    const {input,pairs,middle,value,truth}=calculation(key==='cancel',d==='after',format==='wide');
    const m=w/2,X=i=>(i+.5)*w/4;
    tag(c,'Same executable   ·   image 17',m,19,201,'ink-2',27);
    input.forEach((v,i)=>tag(c,text(v),X(i),67,Math.min(81,w/4-6),i===1&&d==='after'?'four':'one'));
    pairs.forEach(([i,j],t)=>{
      const u=w*(t?.75:.25),ink=t?'two':'one';
      for(const p of [i,j])ruleLine(c,[X(p),84],[u,134],ink,1.6);
      tag(c,text(middle[t]),u,152,100,ink);
      ruleLine(c,[u,168],[m,207],ink,1.6);
    });
    tag(c,'Sum '+value,m,226,110,value===truth?'three':'four');
    label(c,'Training reference  1    ·    exact sum here  '+truth,m,271,'ink-2',11);
    label(c,value>=1.5?'Above threshold':'Below threshold',m,296,'ink-strong');
    return 'Build matches. Input snapshot '+(d==='after'?'changed':'matches')+'. Reduction '+(key==='cancel'?'changed':'matches')+'. Precision '+(format==='wide'?'changed':'matches')+'. Output <b>'+value+'</b>.';
  });
}
