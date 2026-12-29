// Row convention. Source vertices are (±2,0),(0,±b). Reflect across x to build B.
// The draggable handle stays outside the point set even when the short axis vanishes.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function match(b,a,mirror) {
  const t=Math.PI*a/180, p=Math.cos(t),q=Math.sin(t), sign=mirror?-1:1;
  const source=[[2,0],[0,b],[-2,0],[0,-b]];
  const target=source.map(([x,y])=>[x,-y]);
  const moved=source.map(([x,y])=>[p*x-q*y*sign,q*x+p*y*sign]);
  const cost=moved.reduce((e,[x,y],i)=>e+(x-target[i][0])**2+(y-target[i][1])**2,0);
  return {target,moved,cost,min:mirror?0:8*b*b,p,q};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,356,(c,w,h,[a,height],[mode])=>{
    const mirror=mode==='mirror',b=height/10,{target,moved,cost,min,p,q}=match(b,a,mirror);
    const cx=w/2,cy=147,R=Math.min(110,cx-16),to=([x,y])=>[cx+R*.405*x,cy-R*.405*y];
    label(c,mirror?'Mirror, then turn   ·   det −1':'Rotation only   ·   det +1',cx,16,'ink-strong',14);
    curve(c,series(121,i=>[cx+R*Math.cos(i*Math.PI/60),cy+R*Math.sin(i*Math.PI/60)]),'ink-3',1);
    // Different shapes make the correspondence visible even if the outlines coincide.
    function mark([x,y],j,ink,r) {
      if(j===0)pin(c,x,y,ink,r);
      else {
        const n=j===1?3:j===2?4:6;
        curve(c,series(n+1,i=>[x+r*Math.sin(i*2*Math.PI/n),y-r*Math.cos(i*2*Math.PI/n)]),ink,r>6?1.8:2.5);
      }
    }
    for(let j=0;j<4;j++) {
      ruleLine(c,to(target[j]),to(moved[j]),'four',1.5,true);
      ruleLine(c,to(target[j]),to(target[(j+1)%4]),'two',1.4);
      ruleLine(c,to(moved[j]),to(moved[(j+1)%4]),'one',1.5);
    }
    target.forEach((p,j)=>mark(to(p),j,'two',9));
    moved.forEach((p,j)=>mark(to(p),j,'one',4));
    drag(c,[cx+R*p,cy-R*q],'one',(x,y)=>setRange(fig,0,Math.atan2(cy-y,x-cx)*180/Math.PI));
    tag(c,'Cost  '+num(cost,2),cx-57,294,110,'one');
    tag(c,'Floor  '+num(min,2),cx+57,294,110,'three');
    label(c,'σ₁ = 8     σ₂ = '+num(2*b*b,2),cx,333,'ink-2',13);
    return 'Squared mismatch <b>'+num(cost,2)+'</b>. '+(mirror?'A reflection at 0° matches every pair.':
      b===2?'Both singular values tie. Every rotation costs 32.':b===0?'The points are collinear. The mirror costs nothing to undo.':
      'Forbidding reflections costs at least 4 × '+num(2*b*b,2)+' = '+num(min,2)+'.');
  },{format:[a=>a+'°',n=>num(n/10,1)],action:i=>i===0?setRange(fig,0,0):setRange(fig,1,[0,0,10,20][i])});
}
