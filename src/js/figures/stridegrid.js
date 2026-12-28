import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
export const transpose=n=>4*(n%4)+Math.floor(n/4);
export default function(fig){
  exhibit(fig,242,(c,w,h,[row],[v])=>{
    const width=35,dx=(w-4*width)/2;
    centred(c,'Logical matrix',w/2,12);
    for(let i=0;i<16;i++){
      const j=Math.floor(i/4),x=dx+i%4*width,y=27+j*32;
      c.fillStyle=color(j===row?'one':'panel-2');c.fillRect(x+1,y,width-3,29);
      centred(c,String(v==='base'?i:transpose(i)),x+width/2,y+14,j===row?'paper':'ink-2');
      const size=w/16,u=v==='transpose'?i%4===row:j===row;
      c.fillStyle=color(u?'two':'panel-2');c.fillRect(size*i+1,193,size-1,24);
      centred(c,String(v==='copy'?transpose(i):i),size*(i+.5),205,u?'paper':'ink-2',10);
    }
    centred(c,'Physical slots in order',w/2,173);
    return 'Element strides <b>'+(v==='transpose'?'(1, 4)':'(4, 1)')+'</b>. '+(v==='copy'?'New storage.':v==='transpose'?'Same underlying storage.':'Original storage.');
  },{format:[String]});
}
