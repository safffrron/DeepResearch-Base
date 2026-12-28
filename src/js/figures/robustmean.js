import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,scaled} from '../press.js';
import {percent} from '../letters.js';
import {bandit} from '../ledger.js';
export default function(fig){
  exhibit(fig,184,(c,w,h,[k,t])=>{
    const q=bandit(.5,k/100,t/100),a=[q.direct,q.weighted,q.dr];
    const top=Math.max(1,...a),lo=Math.min(0,...a),x=v=>15+(w-30)*(v-lo)/(top-lo);
    for(const [j,v] of a.entries()){
      const y=36+j*60;
      centred(c,['Direct','Weighted','Doubly robust'][j]+'   '+num(v,3),w/2,y-19);
      c.fillStyle=color(['two','one','three'][j]);c.fillRect(x(0),y,x(v)-x(0),11);
    }
    stroke(c,[x(.9),27],[x(.9),175],'ink',1,true);
    return 'Doubly robust bias <b>'+num(q.bias,4)+'</b>. Incorrect propensity and reward estimates can interact.';
  },{format:[percent,scaled]});
}
