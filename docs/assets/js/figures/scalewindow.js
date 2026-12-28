import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {spot} from '../press.js';
import {pow,quantise} from '../scaling.js';
export function valid(t,b,k){
  const tiny=quantise(pow(t+k),1),big=quantise(pow(b+k),1);
  return {tiny,big,ok:tiny>0&&Number.isFinite(big)};
}
export default function(fig){
  exhibit(fig,126,(c,w,h,[a,b,k])=>{
    const s=(w-16)/31,r=valid(a,b,k),allowed=[];
    centred(c,'Loss scale exponent',w/2,13);
    for(let j=0;j<=30;j++){
      const ok=valid(a,b,j).ok;
      if(ok)allowed.push(j);
      c.fillStyle=color(ok?'three':'ink-3');c.fillRect(8+s*j,48,s-1,26);
      if(j%5===0)centred(c,String(j),8+s*(j+.5),94,'ink-2',10);
    }
    spot(c,8+s*(k+.5),38,'two',4);
    return 'Feasible exponents <b>'+(allowed.length?allowed[0]+' to '+allowed.at(-1):'none')+'</b>. Tiny '+(r.tiny?'survives':'rounds to zero')+'. Large '+(Number.isFinite(r.big)?'is finite':'overflows')+'.';
  },{format:[String,String,String]});
}
