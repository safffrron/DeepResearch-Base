import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,scaled} from '../press.js';
import {percent} from '../letters.js';
import {fitGap} from '../ledger.js';
export default function(fig){
  exhibit(fig,229,(c,w,h,[v,t])=>{
    const f=v/100,a=t/100,r=k=>fitGap(f,.6,.9,k),obj=r(a);
    const lo=Math.min(0,Math.floor(Math.min(r(1).a,r(1).b)*2)/2),hi=Math.max(1,Math.ceil(Math.max(r(1).a,r(1).b)*2)/2);
    const {x,y,trace}=plot(c,w,h,[0,1,lo,hi],'Penalty 0','1');
    for(const [k,ink] of [['b','one'],['a','two']]){
      trace(t=>r(t)[k],ink);spot(c,x(a),y(obj[k]),ink);
    }
    centred(c,'Fitted action values',w/2,11);
    return 'Fine <b>'+num(obj.b,4)+'</b>, Standard '+num(obj.a,4)+'. Greedy choice '+(obj.d>0?'Fine':'Standard')+'. Average fitted value under the log '+num(f*obj.b+(1-f)*obj.a,3)+'.';
  },{format:[percent,scaled]});
}
