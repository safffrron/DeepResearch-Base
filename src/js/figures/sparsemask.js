import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke} from '../press.js';
import {maskValues,sparseMask} from '../efficient.js';
export default function(fig){
  exhibit(fig,165,(c,w,h,[k],[type])=>{
    const {mask,error}=sparseMask(k,type==='two');
    const dx=w/8;
    stroke(c,[w/2,5],[w/2,155],'ink-3',1,true);
    maskValues.forEach((v,i)=>{
      const ink=mask[i]?'one':'ink-3',x=dx*(i+.5),y=121-115*Math.abs(v);
      c.fillStyle=color(mask[i]?'one':'panel-2');
      c.fillRect(x-dx*.32,y,dx*.64,121-y);
      centred(c,num(Math.abs(v)).slice(1),x,139,ink,11);
      if(!mask[i])stroke(c,[x-6,y-3],[x+6,y+6],'ink-3',1.5);
    });
    return 'Retain <b>'+mask.filter(Boolean).length+'/8</b>. Sum of squared discarded weights '+num(error,4)+'. '+(type==='two'?'The hardware pattern fixes the count.':'Every position competes with every other.');
  });
}
