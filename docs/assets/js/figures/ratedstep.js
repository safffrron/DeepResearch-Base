import {exhibit,centred} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {pow,power,step} from '../scaling.js';
export default function(fig){
  exhibit(fig,133,(c,w,h,[b,k,t])=>{
    const r=step(b,pow(k),t),max=Math.max(1,r.mfu);
    bar(c,w,32,'Square',r.mfu/max,pct(r.mfu));
    bar(c,w,82,'Causal',r.lower/max,pct(r.lower),'two');
    centred(c,'Fraction of stated dense peak',w/2,117);
    return '<b>'+Math.round(r.rate).toLocaleString('en-US')+' tokens/s</b> globally.'+(r.mfu>1?' Above peak under the square convention. Check timing, skipped work and units.':' Both counts use the same measured interval.');
  },{format:[String,power,String]});
}
