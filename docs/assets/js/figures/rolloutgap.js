import { exhibit } from '../waymarks.js';
import { label, series, pin, ruleLine, curve, handle, setRange } from '../explore.js';

export function rollout(g,reference) {
  const rows=[series(4,t=>20+t+(t>=2?1:0)+(t===3?g:0)), [12,13,14,17],[7,8,9,10]];
  const compare=rows[reference==='early'?0:2], counter=14+compare[3]-compare[2];
  return {rows,counter,effect:17-counter};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,326,(c,w,h,[g],[reference])=>{
    const {rows,counter,effect}=rollout(g,reference),x=t=>39+t*(w-92)/3,y=v=>276-8*(v-6);
    const inks=['one','two','three'];
    ['Early','Late','Never'].forEach((s,i)=>label(c,s,w*(i+.5)/3,15,inks[i]));
    for(let t=0;t<=3;t++){
      ruleLine(c,[x(t),40],[x(t),280],'ink-3',1,true);
      label(c,'t'+t,x(t),300);
    }
    for(const v of [10,15,20,25,30])label(c,v,17,y(v));
    rows.forEach((r,i)=>{
      const ref=i===(reference==='early'?0:2);
      curve(c,r.map((v,t)=>[x(t),y(v)]),inks[i],1.5);
      if(ref)ruleLine(c,[x(2),y(r[2])],[x(3),y(r[3])],inks[i],4);
      r.forEach((v,t)=>{
        pin(c,x(t),y(v),inks[i],5);
        if(i===2||t<i+2)pin(c,x(t),y(v),'panel',3.2);
      });
    });
    const ink=reference==='early'?'one':'three';
    ruleLine(c,[x(2),y(14)],[x(3),y(counter)],ink,2,true);
    pin(c,x(3),y(counter),ink,3.1);
    if(effect)ruleLine(c,[x(3)+12,y(17)],[x(3)+12,y(counter)],'ink-strong',2);
    label(c,(effect>0?'+':'')+effect,x(3)+28,y((17+counter)/2),'ink-strong',14);
    drag(c,[x(3),y(rows[0][3])],'one',(_,v)=>setRange(fig,0,Math.round(6+(276-v)/8-24)));
    return 'Late office at t3, observed 17. Predicted without adoption <b>'+counter+'</b>. Estimate <b>'+effect+
      '</b>. True gain +2. '+(reference==='early'?'The comparison adds '+g+' extra points of learning to the predicted trend.':'The never-treated office supplies the common change of one.');
  });
}
