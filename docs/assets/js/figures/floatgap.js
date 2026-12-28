import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {pow,quantise,formats} from '../scaling.js';
export default function(fig){
  exhibit(fig,158,(c,w,h,[e,k])=>{
    const x=pow(e),a=pow(e-k);
    const z=formats.map((_,j)=>(quantise(x+a,j)-x)/a);
    z.forEach((v,i)=>bar(c,w,28+i*47,formats[i].name,v,pct(v),['one','two','three'][i]));
    return 'Increment <b>'+a.toExponential(3)+'</b> at '+x.toExponential(3)+'. The bars give the fraction retained, with the starting power exactly representable.';
  },{format:[String,String]});
}
