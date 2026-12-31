import {exhibit} from '../waymarks.js';
import {label,ruleLine,tile} from '../explore.js';

export function dispatch(chunk,arrival){
  // Separate prompt work, then one shared decode tick for every active request.
  const active=[{in:0,left:1,out:5,at:[]},{in:arrival,left:8,out:2,at:[]},{in:4,left:2,out:2,at:[]}];
  let t=0,spans=[];
  while(active.some(a=>a.out)){
    const next=active.find(a=>a.in<=t&&a.left);
    if(next){
      const d=Math.min(next.left,chunk);
      spans.push({j:active.indexOf(next),start:t,d,decode:false});
      t+=d;next.left-=d;
    }
    const ready=active.filter(a=>a.in<=t&&!a.left&&a.out);
    for(const a of ready){
      spans.push({j:active.indexOf(a),start:t,d:1,decode:true});
      a.out--;a.at.push(t+1);
    }
    if(ready.length||!next)t++;
  }
  const gaps=active[0].at.slice(1).map((v,j)=>v-active[0].at[j]);
  return {t,spans,active,gap:Math.max(...gaps)};
}
export default function(fig){
  exhibit(fig,275,(c,w,h,[arrival],[chunk])=>{
    const {t,spans,active,gap}=dispatch(+chunk,arrival);
    const X=u=>30+(w-46)*u/26;
    label(c,'Arrivals and service   ·   synthetic ms',w/2,17);
    active.forEach(({in:a},j)=>{
      const y=58+j*51;
      label(c,'ABC'[j],14,y+12);
      ruleLine(c,[X(a),y-7],[X(a),y+30],'ink-strong',1.7);
      ruleLine(c,[X(a),y+29],[X(t),y+29],'ink-3',.75);
    });
    for(const {j,start,d,decode} of spans)tile(c,X(start)+.7,58+51*j,X(d)-X(0)-1.4,23,decode?'one':'two',.82);
    for(let j=0;j<=25;j+=5)label(c,j,X(j),207,'ink-2',10);
    label(c,'A’s longest gap   '+gap+' ms',w/2,248,'ink-strong',14);
    return 'First-token delay for A, B, C <b>'+active.map(v=>v.at[0]-v.in).join(', ')+' ms</b>. Finished at '+t+' ms. Nine generated tokens.';
  },{format:[v=>v+' ms']});
}
