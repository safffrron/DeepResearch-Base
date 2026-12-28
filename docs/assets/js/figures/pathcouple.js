import { num } from '../kit.js';
import { centred,exhibit } from '../waymarks.js';
import { path,spot,scaled } from '../press.js';
export const start=[-2,-1,-.4,.4,1,2],finish=[-2.6,-2,-1.6,1.6,2,2.6];
export function pair(mode) {
  const match=mode==='near'?[0,1,2,3,4,5]:[5,1,4,2,0,3];
  const to=match.map(i=>finish[i]);
  return {to,cost:to.reduce((a,v,i)=>a+(v-start[i])**2,0)/6};
}
export default function(fig) {
  exhibit(fig,240,(c,w,h,[u],[choice])=>{
    const t=u/100, {to,cost}=pair(choice);
    const x=s=>17+(w-34)*s,y=v=>110-v*35;
    start.forEach((r,i)=>{
      const v=to[i],ink=i%2?'one':'two';
      path(c,[[x(0),y(r)],[x(1),y(v)]],ink,1.6);
      spot(c,x(t),y((1-t)*r+t*v),ink,4);
    });
    centred(c,'Source',34,226);centred(c,'Target',w-34,226);
    return 'Same two collections. The average squared trip is <b>'+num(cost,3)+'</b>. At a crossing, the point alone cannot say which way to go.';
  },{format:[scaled]});
}
