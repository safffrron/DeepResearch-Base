import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct,bar} from '../press.js';
import {percent} from '../letters.js';
export const next=(e,good,bad)=>({expected:1+.9*((1-e/2)*good+e*bad/2),optimal:1+.9*good,variance:.81*e/2*(1-e/2)*(good-bad)**2});
export default function(fig){
  exhibit(fig,225,(c,w,h,[k,v],[a])=>{
    const e=k/100,r=next(e,10,v),s=1+.9*(a==='best'?10:v);
    centred(c,'Distribution of the next action',w/2,14);
    bar(c,w,44,'Greedy',1-e/2,pct(1-e/2));
    bar(c,w,75,'Other',e/2,pct(e/2),'two');
    for(const [i,[label,x]] of [['SARSA',s],['Expected',r.expected],['Q',r.optimal]].entries()){
      bar(c,w,119+i*38,label,x/10,num(x,2),['two','three','one'][i]);
    }
    return 'Variance of the sampled target given this transition <b>'+num(r.variance,3)+'</b>.'+(k===0&&a==='other'?' The other action has probability zero here.':'');
  },{format:[percent,String]});
}
