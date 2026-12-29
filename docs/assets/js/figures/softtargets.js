import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar,pct,scaled} from '../press.js';
import {softmax,kl} from '../letters.js';
export default function(fig){
  exhibit(fig,207,(c,w,h,[s])=>{
    const t=s/100,p=softmax([4,2,0],t),q=softmax([3,0,1],t);
    p.forEach((v,i)=>{
      const y=22+i*65;
      bar(c,w,y,'Teach '+(i+1),v,pct(v));
      bar(c,w,y+23,'Learn '+(i+1),q[i],pct(q[i]),'two');
    });
    return 'Teacher to student KL <b>'+num(kl(p,q),5)+'</b> nats. With the temperature squared multiplier, '+num(t*t*kl(p,q),5)+'.';
  },{format:[scaled]});
}
