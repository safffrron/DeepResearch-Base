import { tag, pointTo, curve } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
export function shape(g,goal,correct) {
  const phi=[2,4,goal],rewards=[1,3];
  const v=rewards.map((r,i)=>r+(correct?g:1)*phi[i+1]-phi[i]);
  const raw=1+3*g,paid=v[0]+g*v[1];
  return {v,raw,paid,boundary:-2+g*g*goal};
}
export default function(fig) {
  exhibit(fig,228,(c,w,h,[u,t],[kind])=>{
    const r=shape(u/100,t,kind==='correct');
    const g=u/100, z=kind==='correct'?g:1;
    const gain=4*z, charge=4*g, x=w/2;
    for(const [j,v] of [2,4,t].entries()) {
      const u=w*(1+2*j)/6;
      if(j<2) pointTo(c,[u+22,38],[u+w/3-22,38]);
      tag(c,'Φ '+v,u,38,44,j===1?'two':'one');
    }
    centred(c,'Reward 1',w/3,13);centred(c,'Reward 3',2*w/3,13);
    centred(c,'Discounted shaping terms',x,83);
    for (const [j,term] of ['−2','+'+num(gain),'−'+num(charge),'+'+num(z*g*t)].entries())
      tag(c,term,(j+.5)*w/4,119,w*.224,j===1||j===2?'two':'one');
    curve(c,[[x-w/8,138],[x-w/8,151],[x+w/8,151],[x+w/8,138]],'two');
    centred(c,gain===charge?'Interior cancels':'Interior leaves '+num(gain-charge),x,175,'two',14);
    centred(c,'Original '+num(r.raw)+'    →    Shaped '+num(r.paid),x,206,'ink-strong');
    return 'Shaped rewards '+r.v.map(x=>num(x)).join(' and ')+'. Original '+num(r.raw)+', shaped '+num(r.paid)+'. Return change <b>'+num(r.paid-r.raw,4)+'</b>. Endpoint contribution '+num(r.boundary,4)+'. Uncancelled interior '+num(r.paid-r.raw-r.boundary,4)+'.';
  },{format:[scaled,String]});
}
