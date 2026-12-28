import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { path, scaled, spot, stroke } from '../press.js';
export function play(a,n,kind) {
  let x=1,y=0;
  const points=[[x,y]];
  for(let i=0;i<n;i++){
    if(kind==='extra') [x,y]=[(1-a*a)*x-a*y,(1-a*a)*y+a*x];
    else if(kind==='alternate'){x-=a*y; y+=a*x;}
    else [x,y]=[x-a*y,y+a*x];
    points.push([x,y]);
  }
  return points;
}
export default function(fig) {
  exhibit(fig,262,(c,w,h,[step,k],[method])=>{
    const data=play(step/100,k,method),max=Math.max(1.2,...data.map(([a,b])=>Math.hypot(a,b)));
    const r=Math.min(105,w*.45)/max, at=([a,b])=>[w/2+a*r,125-b*r];
    for(const s of [-1,1]) for(const d of [[s,0],[0,s]]) stroke(c,at([0,0]),at(d.map(t=>t*max)),'ink-3');
    path(c,data.map(at),'one'); spot(c,...at([0,0]),'ink-2',3);
    spot(c,...at([1,0]),'three',5);spot(c,...at(data[k]),'two',5);
    centred(c,'One half-axis is '+num(max,2)+' units',w/2,250);
    return 'Green marks the start. After <b>'+k+'</b> steps the distance from equilibrium is <b>'+num(Math.hypot(...data[k]),4)+'</b>. The axes adapt to the path.';
  },{format:[scaled,String]});
}
