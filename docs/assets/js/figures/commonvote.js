import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct,plot,spot} from '../press.js';
import {percent} from '../letters.js';
import {majority} from '../counter.js';
export default function(fig) {
  exhibit(fig,211,(c,w,h,[k,t,z])=>{
    const n=2*k+1,p=t/100,r=z/100,{x,y,trace}=plot(c,w,h,[0,20,0,1],'1 vote','41 votes');
    const f=(a,v)=>majority(2*Math.round(a)+1,p,v);
    for(const [v,ink] of [[0,'two'],[r,'one']]){
      trace(a=>f(a,v),ink);spot(c,x(k),y(f(k,v)),ink,4);
    }
    centred(c,'Chance the majority is right',w/2,10);
    return 'One vote <b>'+pct(p)+'</b>. Independent majority '+pct(f(k,0))+'. Shared errors <b>'+pct(f(k,r))+'</b>. Effective count for the mean '+num(n/(1+(n-1)*r),2)+'.';
  },{format:[v=>String(2*v+1),percent,percent]});
}
