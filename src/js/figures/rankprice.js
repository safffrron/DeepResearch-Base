import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct} from '../press.js';
import {spectrum,rank} from '../efficient.js';
export default function(fig){
  exhibit(fig,172,(c,w,h,[r])=>{
    const {energy,error,cost}=rank(r);
    centred(c,'Singular values',w/2,14);
    spectrum.forEach((s,i)=>{
      const x=w*(i+.5)/8;
      c.fillStyle=color(i<r?'one':'panel-2');
      c.fillRect(x-w/28,136-s*11,w/14,s*11);
      centred(c,String(s),x,151,'ink-2',11);
    });
    return 'Keep <b>'+pct(energy)+'</b> of squared norm. Frobenius error '+num(error,3)+'. Store '+cost+' scalars in the factors, versus 64 dense.';
  });
}
