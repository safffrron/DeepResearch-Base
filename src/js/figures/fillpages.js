import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {power,pages} from '../efficient.js';
export default function(fig){
  exhibit(fig,177,(c,w,h,[p,k],[policy])=>{
    const b=2**k,a=pages(5,12,p,b,policy==='share'),dx=(w-10)/a.m;
    [a.n,a.m].forEach((n,i)=>{
      const used=p+(i?12:5),y=37+67*i;
      centred(c,'Sequence '+(i?'B':'A')+'    ·    '+used+' tokens',w/2,y-19);
      for(let j=0;j<n;j++){
        const x=5+j*dx,span=dx-2;
        c.fillStyle=color('panel-2');c.fillRect(x,y,span,24);
        c.fillStyle=color(j<a.saved?'three':i?'two':'one');
        c.fillRect(x,y,span*Math.min(1,(used-j*b)/b),24);
      }
    });
    centred(c,'Green pages are stored once',w/2,154,'three');
    return 'Allocate <b>'+a.allocated/b+' physical pages</b> with '+a.allocated+' slots, '+a.slack+' empty. Sharing saves '+a.saved*b+' slots here.';
  },{format:[String,power]});
}
