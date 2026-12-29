import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {power} from '../efficient.js';
export default function(fig){
  exhibit(fig,134,(c,w,h,[j,k,n])=>{
    const d=2**j,r=2**k,base=d*d*2/2**20,extra=4*d*r*n/2**20,all=base+extra,merged=base*n;
    centred(c,'MiB across all tasks',w/2,14);
    [base,extra,all,merged].forEach((v,i)=>bar(c,w,42+25*i,['Base','Adapters','Shared','Merged'][i],v/Math.max(all,merged),num(v,v<1?3:1),['one','two','three','four'][i]));
    return 'One update uses <b>'+pct(2*r/d)+'</b> of the base parameter count. The shared layout needs '+pct(all/merged)+' as much storage as the merged copies.';
  },{format:[power,power,String]});
}
