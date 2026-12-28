import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {pow,MiB} from '../scaling.js';
export default function(fig){
  exhibit(fig,132,(c,w,h,[v,k,b])=>{
    const a=4*pow(v)/MiB;
    bar(c,w,33,'Separate',1,num(a*k,2));
    bar(c,w,85,'Fused',1/k,num(a,2),'two');
    centred(c,'Total traffic in MiB',w/2,119);
    return 'Transfer floor <b>'+num(a*k*MiB/(b*1000),3)+' µs</b> versus '+num(a*MiB/(b*1000),3)+' µs. Ideal traffic ratio '+k+'×.';
  },{format:[v=>'2^'+v,String,String]});
}
