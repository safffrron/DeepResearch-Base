import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar} from '../press.js';
import {predictive} from '../dispatch.js';
export default function(fig){
  exhibit(fig,154,(c,w,h,[k,n])=>{
    const m=(k+1)/22,est=[(k/20)**n,m**n,predictive(k,20,n)];
    est.forEach((a,i)=>bar(c,w,29+i*47,['Observed','Mean','Integrated'][i],a,num(a,4),['two','one','three'][i]));
    return 'Posterior Beta('+(k+1)+', '+(21-k)+'). Integrating adds <b>'+num(est[2]-est[1],5)+'</b> to the mean-based prediction.';
  },{format:[String,String]});
}
