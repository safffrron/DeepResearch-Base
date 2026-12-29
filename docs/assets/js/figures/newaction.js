import { ruleLine, tag } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export const next=(e,good,bad)=>({expected:1+.9*((1-e/2)*good+e*bad/2),optimal:1+.9*good,variance:.81*e/2*(1-e/2)*(good-bad)**2});
export default function(fig){
  exhibit(fig,244,(c,w,h,[k,v],[a])=>{
    const e=k/100,r=next(e,10,v),s=1+.9*(a==='best'?10:v);
    for (const [j,title,prob,value,ink] of [[0,'Greedy',1-e/2,10,'one'],[1,'Other',e/2,v,'two']]){
      const x=w*(j ? .75 : .25), chosen=(a==='best')===(j===0);
      ruleLine(c,[w/2,31],[x,79],ink,1+8*prob,!prob);
      tag(c,title+' '+pct(prob),x,95,w*.46,ink);
      centred(c,'1 + 0.9 × '+value,x,128,ink);
      if(chosen) centred(c,prob?'↑ sampled':'↑ impossible',x,151,'ink-strong',12);
    }
    tag(c,'Reward +1',w/2,23,96,'ink-2');
    for(const [i,name,x,ink] of [[0,'SARSA',s,'two'],[1,'Expected',r.expected,'three'],[2,'Q',r.optimal,'one']]){
      centred(c,name,w*(i+.5)/3,196);
      centred(c,num(x,2),w*(i+.5)/3,221,ink,17);
    }
    return 'SARSA '+num(s)+', expected '+num(r.expected)+', Q '+num(r.optimal)+'. Variance of the sampled target given this transition <b>'+num(r.variance,3)+'</b>.'+(k===0&&a==='other'?' The other action has probability zero here.':'');
  },{action:(_, [k])=>fig.querySelectorAll('.seg button')[Number(Math.random()<k/200)].click(),format:[percent,String]});
}
