import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled} from '../press.js';
import {ucb} from '../dispatch.js';
export default function(fig){
  exhibit(fig,172,(c,w,h,[a,b,k])=>{
    const p=[.7,.4],scores=[a,b].map((n,i)=>ucb({visits:n,total:p[i]*n},a+b,k/100));
    const scale=(w-22)/Math.max(1,...scores);
    scores.forEach((s,i)=>{
      const y=53+i*75;
      centred(c,(i?'Amber':'Blue')+'    '+num(p[i],1)+' + '+num(s-p[i],2)+' = '+num(s,2),w/2,y-25);
      c.fillStyle=color(i?'two':'one');c.fillRect(11,y,scale*p[i],14);
      c.globalAlpha=.35;c.fillRect(11+scale*p[i],y,scale*(s-p[i]),14);c.globalAlpha=1;
    });
    return 'Parent visits '+(a+b)+'. Search next with <b>'+(scores[1]>scores[0]?'Amber':'Blue')+'</b>. The larger observed average is still Blue’s.';
  },{format:[String,String,scaled]});
}
