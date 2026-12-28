import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {percent} from '../letters.js';
export const signal=(p,g)=>Math.max(0,1-p**g-(1-p)**g);
export default function(fig) {
  exhibit(fig,187,(c,w,h,[t,g])=>{
    const p=t/100,v=signal(p,g);
    bar(c,w,26,'All fail',(1-p)**g,pct((1-p)**g),'two');
    bar(c,w,67,'Mixed',v,pct(v),'one');
    bar(c,w,108,'All pass',p**g,pct(p**g),'three');
    bar(c,w,151,'Any pass',1-(1-p)**g,pct(1-(1-p)**g),'ink-3');
    return 'Out of 1,000 prompts of this difficulty, expect about <b>'+Math.round(1000*v)+'</b> with a within-group reward difference. Cost '+(1000*g).toLocaleString('en-US')+' completions.';
  },{format:[percent,String]});
}
