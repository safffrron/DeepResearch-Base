import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled,bar} from '../press.js';
export function shape(g,goal,correct) {
  const phi=[2,4,goal],rewards=[1,3];
  const v=rewards.map((r,i)=>r+(correct?g:1)*phi[i+1]-phi[i]);
  const raw=1+3*g,paid=v[0]+g*v[1];
  return {v,raw,paid,boundary:-2+g*g*goal};
}
export default function(fig) {
  exhibit(fig,175,(c,w,h,[u,t],[kind])=>{
    const r=shape(u/100,t,kind==='correct');
    centred(c,'Potential 2 → 4 → '+t,w/2,14);
    bar(c,w,52,'Original',r.raw/10,num(r.raw));
    bar(c,w,91,'Shaped',r.paid/10,num(r.paid),'two');
    centred(c,'Shaped rewards '+r.v.map(v=>num(v)).join(' and '),w/2,139);
    return 'Return change <b>'+num(r.paid-r.raw,4)+'</b>. Endpoint contribution '+num(r.boundary,4)+'. Uncancelled interior '+num(r.paid-r.raw-r.boundary,4)+'.';
  },{format:[scaled,String]});
}
