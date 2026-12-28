import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke} from '../press.js';
export default function(fig){
  exhibit(fig,225,(c,w,h,[n],[feature])=>{
    const mark=feature==='mark';
    ['Paper','Mark','Ink chosen'].forEach((v,i)=>centred(c,v,[6+w*.24,w*.56+6,w*.82][i],13,'ink-2',11));
    for(let i=0;i<4;i++){
      const y=50+48*i;
      c.fillStyle=color(i>=2?'ink-3':'paper');c.fillRect(6,y-16,w*.48,32);
      c.fillStyle=color(i%2?'two':'one');c.fillRect(w*.56,y-11,13,22);
      centred(c,mark&&i%2?'Amber':'Blue',w*.82,y);
      stroke(c,mark?[w*.56,y+15]:[6,y+20],mark?[w*.56+13,y+15]:[6+w*.48,y+20],'three',2);
    }
    return 'Green underlines what is kept. Mean square per pixel <b>'+num((mark?n-1:1)/(4*n),5)+'</b>. Correct ink <b>'+(mark?'100%':'50%')+'</b> over all four equally likely combinations. A tie chooses Blue.';
  },{format:[String]});
}
