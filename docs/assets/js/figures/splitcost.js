import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pow,power,footprint,add} from '../scaling.js';
export function split(d,k){
  return [0,1,2,3].map(i=>[add(footprint(7,d,i)),(1-1/d)*14*[2,2,2,3*k][i]]);
}
export default function(fig){
  exhibit(fig,209,(c,w,h,[j,k])=>{
    const a=split(pow(j),k);
    const row=(i,t)=>t.forEach((s,u)=>centred(c,s,w*[.16,.52,.85][u],20+i*38,i?'ink-2':'ink-3',11));
    row(0,['Scheme','State GB','Sent GB']);
    a.forEach(([m,r],i)=>row(i+1,[['DDP','Stage 1','Stage 2','Stage 3'][i],num(m,2),num(r,2)]));
    return 'Per rank per update. Stages 1 and 2 show ideal single synchronisations. Stage 3 performs <b>'+2*k+' weight gathers</b> and '+k+' gradient scatters per layer.';
  },{format:[power,String]});
}
