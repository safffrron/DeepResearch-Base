import {color,num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {learning} from '../learned-values.js';
import {title,checkpoint} from '../returns.js';
import {avg} from '../letters.js';
import {pct} from '../press.js';
export default function(fig) {
  exhibit(fig,242,(c,w,h,[t],[u])=>{
    const lines=[];
    for(const [j,data] of learning[+u].entries()){
      const y=j*77+18,step=Math.min(17,(w-10)/16),l=w/2-8*step;
      const x=data.map(d=>d[t]),fraction=avg(x.map(v=>+(v[0]===1))),loss=avg(x.map(v=>v[2]));
      centred(c,title[j]+'    '+pct(fraction)+'    loss '+num(loss,3),w/2,y,'ink-2',12);
      x.forEach(([p],i)=>{
        c.fillStyle=color(['two','three','four','ink-3'][p]);
        c.fillRect(l+i%16*step,y+14+Math.floor(i/16)*10,step-2,8);
      });
      lines.push(title[j]+' '+num(avg(x.map(v=>v[1])),2));
    }
    return 'Mean largest learned estimate in Ready. <b>'+lines.join(', ')+'</b>. Exact optimal value 28.98.';
  },{format:[checkpoint]});
}
