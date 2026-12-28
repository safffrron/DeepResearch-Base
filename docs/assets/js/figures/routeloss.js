import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,path} from '../press.js';
import {budget} from '../dispatch.js';
import {orders} from '../order-results.js';
export default function(fig){
  exhibit(fig,215,(c,w,h,[j],[mode])=>{
    const row=orders[+mode],a=row[j],{x,y}=plot(c,w,h,[0,5,0,.1],'8 simulations','8192');
    centred(c,'Mean regret per contract',w/2,10);
    for(const [k,ink] of [['modelLoss','one'],['loss','two']]){
      path(c,row.map((v,i)=>[x(i),y(v[k])]),ink);
      row.forEach((v,i)=>spot(c,x(i),y(v[k]),ink,i===j?5:2));
    }
    return 'Ordinary, Blue, Amber counts <b>'+a.counts.join(', ')+'</b>. Model regret '+num(a.modelLoss,5)+'. True regret <b>'+num(a.loss,5)+'</b>, standard error '+num(a.se,5)+'.';
  },{format:[v=>String(budget[v])]});
}
