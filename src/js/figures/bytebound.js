import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {power,roof} from '../efficient.js';
export default function(fig){
  exhibit(fig,137,(c,w,h,[a,b,bw,peak])=>{
    const r=roof(2**a,2**b,bw,peak);
    centred(c,'Ideal time per step in ms',w/2,15);
    [r.memory,r.compute,r.ms].forEach((v,i)=>bar(c,w,46+34*i,['Memory','Compute','Floor'][i],v/r.ms,num(v,3),['one','two','three'][i]));
    return 'Weights 3.50 GB, cache <b>'+num(r.kv/1e9)+' GB</b>. '+num(r.flops/1e9,2)+' GFLOP. Ideal ceiling ≈ '+num(2**a*1000/r.ms,0)+' output tokens/s.';
  },{format:[power,power,String,String]});
}
