import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,pct} from '../press.js';
import {power} from '../letters.js';
export function select(n,r) {
  const low=((1-r)*.6)**n, top=1-(1-r)**n, exact=(1-r)**n-low;
  return {low,top,exact,proxy:.8*exact+top};
}
export default function(fig) {
  exhibit(fig,232,(c,w,h,[k,f])=>{
    const r=f/1000,{x,y,trace}=plot(c,w,h,[0,10,0,1],'1 draw','1024 draws');
    const s=select(2**k,r);
    for(const [metric,ink] of [['proxy','two'],['exact','one']]){
      trace(v=>select(2**v,r)[metric],ink);
      spot(c,x(k),y(s[metric]),ink,4);
    }
    centred(c,'Selection by proxy score',w/2,11);
    return 'Mean proxy <b>'+num(s.proxy,3)+'</b>. Correct <b>'+pct(s.exact)+'</b>, polished error '+pct(s.top)+', plain error '+pct(s.low)+'.';
  },{format:[power,v=>num(v/10,1)+'%']});
}
