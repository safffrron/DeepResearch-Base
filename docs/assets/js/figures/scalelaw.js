import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,pct} from '../press.js';
import {scaling,pow,power} from '../scaling.js';
export default function(fig){
  exhibit(fig,215,(c,w,h,[i,t,b])=>{
    const f=k=>scaling(pow(k),t/100,b/100),{x,y,trace}=plot(c,w,h,[0,8,0,1],'1 rank','256');
    for(const [m,ink] of [['eff','one'],['weakEff','two']]){
      trace(v=>f(v)[m],ink);spot(c,x(i),y(f(i)[m]),ink);
    }
    centred(c,'Strong and weak efficiency',w/2,10);
    return 'Strong <b>'+pct(f(i).eff)+'</b>, speedup '+num(f(i).speed,3)+'×. Weak '+pct(f(i).weakEff)+'.';
  },{format:[power,String,String]});
}
