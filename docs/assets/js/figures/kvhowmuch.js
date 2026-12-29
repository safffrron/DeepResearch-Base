import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {cache,power} from '../efficient.js';
export default function(fig){
  exhibit(fig,151,(c,w,h,[g,j,n,b])=>{
    const sizes=[32,2**g,1].map(a=>cache(32,a,128,b,2**j,n));
    centred(c,'Total cache in GiB',w/2,15);
    sizes.forEach((a,i)=>bar(c,w,51+36*i,['MHA',2**g+' KV','MQA'][i],a.total/sizes[0].total,num(a.total/2**30,a.total<2**30?3:1),['one','two','three'][i]));
    return 'Middle design <b>'+sizes[1].per/1024+' KiB per token</b>, '+num(sizes[1].seq/2**30,3)+' GiB per sequence. Each KV head serves '+32/2**g+' queries at a position.';
  },{format:[power,power,String,String]});
}
