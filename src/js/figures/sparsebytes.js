import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {percent} from '../letters.js';
import {csr,power} from '../efficient.js';
export default function(fig){
  exhibit(fig,135,(c,w,h,[d,b,j])=>{
    const a=csr(1024,2**j,d/100,b),scale=Math.max(a.dense,a.values+a.indices);
    centred(c,'Storage in KiB',w/2,14);
    [a.dense,a.values,a.indices,a.values+a.indices].forEach((v,i)=>bar(c,w,40+26*i,['Dense','Values','Indices','CSR total'][i],v/scale,num(v/1024,1),['one','two','three','four'][i]));
    return 'CSR takes <b>'+pct(a.ratio)+'</b> of dense storage for '+a.entries.toLocaleString('en-US')+' entries. Smaller values make each four-byte index relatively more expensive.';
  },{format:[percent,String,power]});
}
