import { tile } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
import { csr, power } from '../efficient.js';
export default function(fig){
  let selected=0;
  exhibit(fig,300,(c,w,h,[d,b,j])=>{
    const a=csr(1024,2**j,d/100,b);
    const side=Math.min(20,(w-28)/9), width=8*side;
    const entries=Array.from({length:32},(_,i)=>i).filter(i=>(i*13+3)%32<Math.round(.32*d));
    const ptr=[0];
    centred(c,'One 4 × 8 illustration',w/2,14);
    for(let row=0;row<4;row++){
      for(let j=0;j<8;j++){
        const i=row*8+j, x=w/2-width/2+j*side, y=32+row*20;
        const live=entries.includes(i);
        tile(c,x,y,side-2,18,live?(row===selected?'two':'one'):'panel-2',1,2);
        if(live) centred(c,String(j),x+(side-2)/2,y+9,'paper',11);
      }
      ptr.push(entries.filter(i=>i<(row+1)*8).length);
    }
    centred(c,'Row pointers   [ '+ptr.join('  ' )+' ]',w/2,134);
    const step=Math.min(20,(w-12)/16);
    entries.forEach((v,i)=>{
      const x=w/2+(i%16-8)*step,y=157+Math.floor(i/16)*22;
      tile(c,x,y,step-1,19,Math.floor(v/8)===selected?'two':'one');
      centred(c,String(v%8),x+(step-1)/2,y+9,'paper',11);
    });
    centred(c,'Row '+selected+'   →   slots ['+ptr[selected]+', '+ptr[selected+1]+')',w/2,222,'two');
    centred(c,'Full matrix   ·   '+num(a.dense/1024,1)+' KiB dense',w/2,255);
    centred(c,num(a.values/1024,1)+' values + '+num(a.indices/1024,1)+' index KiB',w/2,277,'ink-strong',w<310?11:12);
    return 'Row '+selected+' uses offsets '+ptr[selected]+' to '+ptr[selected+1]+' (exclusive). CSR total '+num((a.values+a.indices)/1024,1)+' KiB. CSR takes <b>'+pct(a.ratio)+'</b> of dense storage for '+a.entries.toLocaleString('en-US')+' entries. Smaller values make each four-byte index relatively more expensive.';
  },{action:()=>{selected=(selected+1)%4;},format:[percent,String,power]});
}
