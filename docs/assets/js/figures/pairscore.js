import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,pct,scaled} from '../press.js';
import {preference} from '../ledger.js';
export const loss=(d,p)=>Math.max(0,d)+Math.log1p(Math.exp(-Math.abs(d)))-p*d;
export default function(fig){
  exhibit(fig,216,(c,w,h,[t,k])=>{
    const p=t/20,d=k/100,{x,y,trace}=plot(c,w,h,[-5,5,0,5.1],'Gap −5','5');
    const best=t>0&&t<20?Math.log(p/(1-p)):null;
    trace(z=>loss(z,p));spot(c,x(d),y(loss(d,p)),'one',4.5);
    if(best!==null)spot(c,x(best),y(loss(best,p)),'three',3);
    centred(c,'Mean loss per comparison',w/2,11);
    return 'Predicted vote '+pct(preference(d,.5,1).vote)+'. Mean loss '+num(loss(d,p),4)+'. Optimal gap <b>'+(best===null?'no finite optimum':num(best,4))+'</b>.';
  },{format:[String,scaled]});
}
