import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {packing,power} from '../efficient.js';
export default function(fig){
  exhibit(fig,135,(c,w,h,[a,b,g])=>{
    const byte=a|(b<<4),bits=byte.toString(2).padStart(8,'0'),dx=(w-12)/8;
    centred(c,'high  '+b,6+dx*2,20,'two');centred(c,'low  '+a,6+dx*6,20,'one');
    [...bits].forEach((v,i)=>{
      const x=6+dx*i,ink=i<4?'two':'one';
      c.fillStyle=color('panel-2');c.fillRect(x+2,39,dx-4,40);
      centred(c,v,x+dx/2,59,ink,16);
      centred(c,String(2**(7-i)),x+dx/2,94,'ink-3',10);
    });
    centred(c,'byte  '+byte+'   ·   0x'+byte.toString(16).padStart(2,'0'),w/2,121);
    return 'Masking with 15 gives <b>'+(byte&15)+'</b>. Shifting right four places gives <b>'+(byte>>4)+'</b>. At this group size each weight costs '+num(packing(2**g,4,2**g).effective,4)+' bits.';
  },{format:[String,String,power]});
}
