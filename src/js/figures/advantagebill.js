import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,scaled} from '../press.js';
import {percent} from '../letters.js';
import {solve,machine,scores,actionNames} from '../decisions.js';
export default function(fig){
  exhibit(fig,209,(c,w,h,[p,t],[i])=>{
    const g=t/100,m=machine(),pi=[0,p/100],v=solve(m,pi,g),q=scores(m,v,g)[i];
    const a=q.map(x=>x-v[i]),scale=Math.max(...q,v[i]);
    centred(c,'One choice, then resume the policy',w/2,13);
    for(const j of [0,1]){
      bar(c,w,53+67*j,actionNames[i][j],q[j]/scale,num(q[j],3),j?'two':'one');
      centred(c,'Advantage '+num(a[j],3),w/2,81+67*j);
    }
    bar(c,w,181,'Value',v[i]/scale,num(v[i],3),'three');
    return 'Policy-weighted advantage <b>'+num((1-pi[i])*a[0]+pi[i]*a[1],4)+'</b>. The policy runs in Ready and services Worn with probability '+p+'%.';
  },{format:[percent,scaled]});
}
