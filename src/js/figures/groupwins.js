import { label, series, tile, tag } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export const signal=(p,g)=>Math.max(0,1-p**g-(1-p)**g);
export default function(fig) {
  let draws = series(64, Math.random);
  exhibit(fig,w => 139 + 21*Math.ceil(+fig.querySelectorAll('input')[1].value/Math.min(16,Math.max(8,Math.floor(w/21)))),(c,w,h,[t,g])=>{
    const p=t/100,v=signal(p,g);
    const group = draws.slice(0,g).map(x=>x<p), wins = group.filter(Boolean).length;
    const mixed = wins>0 && wins<g, cols = Math.min(16,Math.max(8,Math.floor(w/21))), d = Math.min(22,(w-10)/cols);
    label(c,'One prompt   ·   '+wins+' of '+g+' passed',w/2,16,'ink-strong',14);
    group.forEach((ok,i)=>{
      const n = Math.min(cols,g-Math.floor(i/cols)*cols);
      const x = w/2 + (i%cols-(n-1)/2)*d, y = 48 + Math.floor(i/cols)*21;
      tile(c,x-d*.43,y-9,d*.86,18,ok?'three':'two',.17);
      label(c,ok?'✓':'×',x,y,ok?'three':'two',14);
    });
    const y = 48 + Math.ceil(g/cols)*21;
    tag(c,mixed?'Reward difference':'No reward difference',w/2,y+8,167,mixed?'one':'ink-2');
    for(const [i,t,x,ink] of [[0,'All fail',(1-p)**g,'two'],[1,'Mixed',v,'one'],[2,'All pass',p**g,'three']]){
      label(c,t,w*(i+.5)/3,y+49,ink);
      label(c,pct(x),w*(i+.5)/3,y+69,ink,14);
    }
    return 'Sample <b>'+wins+' of '+g+'</b> passed. Probability of any pass <b>'+pct(1-(1-p)**g)+'</b>. Out of 1,000 prompts of this difficulty, expect about <b>'+Math.round(1000*v)+'</b> with a within-group reward difference. Cost '+(1000*g).toLocaleString('en-US')+' completions.';
  },{action: () => { draws = series(64, Math.random); },format:[percent,String]});
}
