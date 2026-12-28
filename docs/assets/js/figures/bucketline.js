import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke} from '../press.js';
import {buckets} from '../scaling.js';
export default function(fig){
  exhibit(fig,169,(c,w,h,[k,u,b])=>{
    const r=buckets(k,u/1000,b),s=(w-20)/r.end;
    for(const t of r.list){
      c.fillStyle=color('one');c.fillRect(10+(t.ready-12/k)*s,45,Math.max(.5,12/k*s-1),23);
      c.fillStyle=color('two');c.fillRect(10+t.start*s,93,Math.max(.5,(t.end-t.start)*s-1),23);
    }
    stroke(c,[10+12*s,32],[10+12*s,133],'ink',1,true);
    centred(c,'Backward and communication',w/2,13);
    centred(c,'Total '+num(r.end,3)+' ms',w/2,148);
    return 'Communication work '+num(r.total,3)+' ms. Exposed tail <b>'+num(r.tail,3)+' ms</b>.';
  },{format:[String,String,String]});
}
