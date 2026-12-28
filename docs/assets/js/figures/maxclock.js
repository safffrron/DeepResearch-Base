import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled,stroke} from '../press.js';
import {percent} from '../letters.js';
import {machine,solve,policySteps} from '../decisions.js';
export default function(fig) {
  exhibit(fig,218,(c,w,h,[t,a])=>{
    const g=t/100,m=machine(a/100),{x,y,trace}=plot(c,w,h,[0,.99,-2,4],'Discount 0','0.99');
    for(const [pi,ink] of [[[0,0],'one'],[[0,1],'two'],[[1,1],'three']]){
      const f=v=>(1-v)*solve(m,pi,v)[1];
      trace(f,ink);spot(c,x(g),y(f(g)),ink,4);
    }
    stroke(c,[x(g),y(-2)],[x(g),y(4)],'ink-3',1,true);
    centred(c,'Normalised return from Worn',w/2,10);
    const {pi,v}=policySteps(m,g).at(-1);
    return 'One optimal rule <b>'+(pi[0]?'rest':'run')+' in Ready, '+(pi[1]?'service':'run')+' in Worn</b>. Value from Worn '+num(v[1],3)+'.';
  },{format:[scaled,percent]});
}
