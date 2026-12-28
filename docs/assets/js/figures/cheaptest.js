import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {percent} from '../letters.js';
export function passed(p,t,f) {
  const good=p*t,bad=(1-p)*f;
  return {good,bad,precision:good/(good+bad)};
}
export default function(fig) {
  exhibit(fig,178,(c,w,h,[v,a,b])=>{
    const {good,bad,precision}=passed(v/1000,a/100,b/1000);
    const show=v=>String(Math.round(100000*v));
    bar(c,w,28,'True pass',good/(good+bad),show(good));
    bar(c,w,71,'False pass',bad/(good+bad),show(bad),'two');
    bar(c,w,117,'Precision',precision,pct(precision),'three');
    bar(c,w,154,'Pass rate',good+bad,pct(good+bad),'ink-3');
    return 'Per 100,000 attempts, about <b>'+show(good+bad)+'</b> pass. Of those, <b>'+pct(1-precision)+'</b> are wrong.';
  },{format:[v=>pct(v/1000),percent,v=>pct(v/1000)]});
}
