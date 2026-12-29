// Compact SVD in fixed axes. Nonzero singular directions map from R³ to R².
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pointTo, ruleLine, series, setRange, tag } from '../explore.js';

export function update(s,delta,a) {
  const map=t=>t?t/Math.sqrt(t*t+delta):0;
  const b=map(5),d=map(s),x=Math.cos(a*Math.PI/180),y=Math.sin(a*Math.PI/180);
  return {x,y,b,d,input:[.6*x,.8*x,y],matrix:[[.6*b,.8*b,0],[0,0,d]]};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,w=>w>=510?297:526,(c,w,h,[raw,a],[mode])=>{
    const s=raw/10,delta=Number(mode),{x,y,b,d,input,matrix}=update(s,delta,a);
    const wide=w>=510;
    for(let j=0;j<2;j++){
      const cx=wide?w*(j ? .75 : .25):w/2,cy=wide?123:j?368:116;
      const p=(u,v)=>[cx+81*u,cy-81*v];
      const circle=(r,t,ink,line)=>curve(c,series(129,i=>p(r*Math.cos(i*Math.PI/64),t*Math.sin(i*Math.PI/64))),ink,line);
      label(c,j?'After scaling':'Gradient image ÷ 5',cx,cy-101,'ink-strong',14);
      ruleLine(c,p(-1.07,0),p(1.07,0));ruleLine(c,p(0,-1.07),p(0,1.07));
      circle(1,1,'ink-3',1);
      const r=j?b:1,t=j?d:s/5,ink=j?'three':'two';
      circle(r,t,ink,2);
      pointTo(c,p(0,0),p(r*x,t*y),ink,2);
      if(!j){
        ruleLine(c,p(x,y),p(r*x,t*y),'one',1.3,true);
        drag(c,p(x,y),'one',(u,v)=>setRange(fig,1,Math.atan2(cy-v,u-cx)*180/Math.PI));
      }
      tag(c,j?'Gains   '+num(b,3)+', '+num(d,3):'Stretches   5, '+num(s,1),cx,cy+108,180,ink);
    }
    label(c,'Input   ('+input.map(v=>num(v,2)).join(', ')+')',w/2,h-20,'one',12);
    return 'Scaled rows ('+matrix[0].map(v=>num(v,3)).join(', ')+') and ('+matrix[1].map(v=>num(v,3)).join(', ')+
      '). '+(!s?'Rank one. The second direction disappears.':delta?'Damping suppresses the weak direction more.':'The two nonzero stretches are now one.')+
      ' The direction (−4, 3, 0) is always killed.';
  },{format:[v=>num(v/10,1),v=>v+'°'],action:i=>i===0?setRange(fig,1,90):setRange(fig,0,[0,0,1,10][i])});
}
