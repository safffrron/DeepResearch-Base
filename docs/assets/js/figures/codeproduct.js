import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,scaled} from '../press.js';
import {sum,clamp} from '../efficient.js';
import {roundTo} from '../scaling.js';
export function reencode(a,b,s){
  const values=[3,6,1].map((t,i)=>(t-a)*([6,3,5][i]-b));
  const acc=sum(values)+2,real=acc/8;
  const code=clamp(roundTo(real*100/s,1)+8,0,15);
  return {values,acc,real,code,decoded:(code-8)*s/100};
}
export default function(fig){
  exhibit(fig,135,(c,w,h,[a,b,s])=>{
    const {values,acc,real,code,decoded}=reencode(a,b,s);
    centred(c,'Centred products and bias',w/2,13);
    [...values,2].forEach((v,i)=>{
      const x=w*(i+.5)/4;
      centred(c,(i<3?'term '+(i+1):'bias'),x,45,'ink-3',11);
      centred(c,String(v),x,72,i===3?'two':'one',17);
    });
    stroke(c,[10,95],[w-10,95]);
    centred(c,'sum  '+acc+'     ×  0.125   =   '+num(real,3),w/2,114);
    return 'Integer accumulator <b>'+acc+'</b>. Output code '+code+' reconstructs '+num(decoded)+'. Final error '+num(decoded-real,3)+'.';
  },{format:[String,String,scaled]});
}
