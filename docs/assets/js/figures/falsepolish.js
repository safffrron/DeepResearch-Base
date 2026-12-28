import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,pct} from '../press.js';
import {percent} from '../letters.js';
import {pickBest} from '../ledger.js';
export default function(fig){
  exhibit(fig,215,(c,w,h,[n,k])=>{
    const t=k/100,{x,y,trace}=plot(c,w,h,[1,100,0,1],'1 candidate','100');
    const r=pickBest(n,t);
    for(const [m,ink] of [['proxy','one'],['actual','two']]){
      trace(i=>pickBest(i,t)[m],ink);spot(c,x(n),y(r[m]),ink);
    }
    centred(c,'Proxy and true quality',w/2,10);
    return 'Chance of choosing a defect <b>'+pct(r.rare)+'</b>. Proxy '+num(r.proxy,4)+', true quality '+num(r.actual,4)+'.';
  },{format:[String,percent]});
}
