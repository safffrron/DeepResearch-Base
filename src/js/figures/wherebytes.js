import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar} from '../press.js';
import {pow,power,decoder,GiB} from '../scaling.js';
export function allocation(b,t,h){
  return [16*decoder().total,2*16*b*h*t*t,2*16*b*t*1024].map(v=>v/GiB);
}
export default function(fig){
  exhibit(fig,169,(c,w,h,[b,k,j])=>{
    const a=allocation(b,pow(k),j);
    a.forEach((v,i)=>bar(c,w,32+i*50,['State','Attention','Residual'][i],v/Math.max(...a),num(v,2),['one','two','three'][i]));
    return 'Sizes in GiB. Attention alone is <b>'+num(a[1]/a[0],2)+' times</b> persistent state. Residuals grow linearly with token count.';
  },{format:[String,power,String]});
}
