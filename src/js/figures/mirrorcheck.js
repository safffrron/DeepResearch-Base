import { num } from '../kit.js';
import { centred, exhibit, seq } from '../waymarks.js';
import { spread, bar, pct } from '../press.js';
export default function(fig) {
  exhibit(fig,240,(c,w,h,[k],[model])=>{
    const e=k/100, plus=model==='full';
    centred(c,'Generated signs (%)',w/2,13);
    spread(c,w,47,seq(8,i=>(i<4?1-e:e)/4),.25);
    bar(c,w,163,'Invalid',e,pct(e),'two');
    bar(c,w,193,'Distance',plus?e:0,num(plus?4*e:0),'one');
    centred(c,'Squared Gaussian distance on a scale of 0 to 4',w/2,222,'ink-3',w<320?10:12);
    return 'Wrong borders <b>'+pct(e)+'</b>. Squared distance from means <b>'+num(plus?4*e*e:0,3)+'</b>, from covariances <b>'+num(plus?4*e*(1-e):0,3)+'</b>. The features '+(plus?'include the product.':'are the three individual attributes.');
  },{format:[v=>v+'%']});
}
