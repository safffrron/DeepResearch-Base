import { wheel, label, pointTo } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { num } from '../kit.js';
import { pct, scaled } from '../press.js';
import { softmax, sum } from '../letters.js';
export function soft(t,k) {
  const q=[2,k,0],p=softmax(q,t),h=-sum(p.map(x=>x*Math.log(x))),v=sum(q.map((x,i)=>x*p[i]));
  return {p,h,v,value:v+t*h};
}
export default function(fig) {
  let u = Math.random();
  exhibit(fig,251,(c,w,h,[t,k])=>{
    const a=soft(t/100,k/100);
    const inks=['one','two','three'], names=['Run','Service','Wait'];
    const action = u<a.p[0]?0:u<a.p[0]+a.p[1]?1:2;
    const x=w/2,y=99,r=74,angle=2*Math.PI*u-Math.PI/2;
    wheel(c,x,y,r,a.p.map((p,i)=>[p,inks[i]]),.73);
    pointTo(c,[x+41*Math.cos(angle),y+41*Math.sin(angle)],[x+82*Math.cos(angle),y+82*Math.sin(angle)],'ink-strong',2.5);
    label(c,names[action],x,y,inks[action],15);
    names.forEach((name,i)=>{
      label(c,name,w*(i+.5)/3,208,inks[i]);
      label(c,pct(a.p[i]),w*(i+.5)/3,230,inks[i],14);
    });
    return names.join(', ')+': '+a.p.map(pct).join(', ')+'. Drew '+names[action]+'. Expected action value '+num(a.v,3)+'. Entropy '+num(a.h,3)+' nats. Regularised value <b>'+num(a.value,3)+'</b>.';
  },{action:()=>{u=Math.random();},format:[scaled,scaled]});
}
