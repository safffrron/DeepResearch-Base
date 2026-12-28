import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,pct,scaled} from '../press.js';
import {percent} from '../letters.js';
import {signal,inspect} from '../dispatch.js';
export default function(fig){
  exhibit(fig,209,(c,w,h,[p,k,t])=>{
    const b=p/100,s=k/100,q=inspect(b,s,t/100,1),{u,yes,no}=signal(b,s);
    centred(c,'Buy one test',w/2,12);
    [yes,no].forEach((v,i)=>{
      const x=w*(i ? .75 : .25),ink=i?'two':'one';
      stroke(c,[w/2,30],[x,74],ink,2);
      centred(c,(i?'Amber':'Blue')+' report',x,90,ink,12);
      centred(c,pct(i?1-u:u),x,109);
      stroke(c,[x,125],[x,140]);
      centred(c,'Use '+(v>=.5?'Blue':'Amber'),x,157);
      centred(c,pct(Math.max(v,1-v)),x,180,'three');
    });
    return 'Act now '+num(q.stop,4)+'. Buy the report '+num(q.look,4)+' after cost. Decision <b>'+q.policy+'</b>.';
  },{format:[percent,percent,scaled]});
}
