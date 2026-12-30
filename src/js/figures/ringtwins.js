import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, series, pin, tile } from '../explore.js';

export function messages(two,signal,round){
  const d=two?3:6;
  const neighbours=series(6,i=>[1,d-1].map(a=>Math.floor(i/d)*d+(i+a)%d));
  let values=neighbours.map(([a,b],j)=>signal==='mark'?+(j===0):signal==='triangle'?+neighbours[a].includes(b):1);
  for(let t=0;t<round;t++)values=neighbours.map(([a,b],i)=>(values[i]+values[a]+values[b])/3);
  return {values,neighbours,sum:values.reduce((a,b)=>a+b),energy:values.reduce((s,v)=>s+v*v,0)};
}
export default function(fig){
  let t=0;
  exhibit(fig,w=>w<500?426:252,(c,w,h,_,[signal,read])=>{
    const graphs=[messages(false,signal,t),messages(true,signal,t)];
    graphs.forEach(({values,neighbours},j)=>{
      const stack=w<500,cx=stack?w/2:w*(.25+j/2),cy=stack?94+j*204:113;
      const r=j?43:59;
      const at=i=>{
        const ang=(i%(j?3:6))*Math.PI*(j?2/3:1/3)-Math.PI/2;
        return [cx+(j?(i<3?-54:54):0)+r*Math.cos(ang),cy+r*Math.sin(ang)];
      };
      neighbours.forEach((ns,i)=>ns.forEach(k=>{if(k>i)ruleLine(c,at(i),at(k),'ink-2',1.7);}));
      values.forEach((v,i)=>{
        const [x,y]=at(i);
        pin(c,x,y,'panel',16.5);
        pin(c,x,y,v>0?'one':'ink-3',14);
        label(c,num(v,2).replace(/^0\./,'.'),x,y,'paper',10);
        if(signal==='mark'&&!i)pin(c,x+11,y-11,'two',4);
      });
      const v=graphs[j][read];
      tile(c,cx-86,cy+78,172,24,'one',.11,7);
      label(c,(j?'Two triangles':'Cycle')+'   '+num(v,4),cx,cy+90);
    });
    const same=Math.abs(graphs[0][read]-graphs[1][read])<1e-9;
    return 'Round <b>'+t+'</b>. '+(same?'Readouts agree.':'Readouts differ.')+
      (signal==='mark'?' Amber marks the initially active node.':signal==='triangle'?'The initial feature checks whether the two neighbours are adjacent.':'Every initial feature is one.')+
      (t===16?' Last round shown.':'');
  },{action(i){t=i===0?Math.min(16,t+1):i===1?Math.max(0,t-1):i===2?16:0;}});
}
