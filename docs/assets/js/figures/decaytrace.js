import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled,pct} from '../press.js';
import {mixWeights,targets,advantage,values} from '../returns.js';
export default function(fig){
  exhibit(fig,214,(c,w,h,[k])=>{
    const l=k/100,n=targets(0),weight=mixWeights(n.length,l);
    centred(c,'Weight on each target',w/2,15);
    weight.forEach((p,i)=>{
      const x=w*(i+.5)/5;
      c.fillStyle=color(i===4?'two':'one');
      c.fillRect(x-w*.07,123-p*78,w*.14,p*78);
      centred(c,pct(p),x,107-p*78,'ink-2',10);
      centred(c,(i+1)+' step',x,144,'ink-3',11);
      centred(c,num(n[i],3),x,167,'ink-2',10);
    });
    centred(c,'Target values below the bars',w/2,197,'ink-3',11);
    return 'Weighted target <b>'+num(values[0]+advantage(0,l),4)+'</b>. Difference from the old estimate '+num(advantage(0,l),4)+'.';
  },{format:[scaled]});
}
