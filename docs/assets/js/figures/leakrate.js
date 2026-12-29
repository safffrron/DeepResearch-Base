import { label, tile } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export function bounds(a,t){return [Math.max(0,(a-t)/(1-t)),Math.min(1,a/(1-t))];}
export default function(fig) {
  exhibit(fig,298,(c,w,h,[a,t])=>{
    const [lo,hi]=bounds(a/100,t/100);
    const d = Math.min(17,(w-14)/20);
    for(const [j,count,acc] of [[0,Math.min(a,t),lo],[1,Math.max(0,a-(100-t)),hi]]){
      const y = 17 + j*144;
      label(c,(j?'Highest':'Lowest')+' clean score   '+pct(acc),w/2,y,'ink-strong',14);
      for(let i=0;i<100;i++){
        const exposed = i<t, right = exposed ? i<count : i-t<a-count;
        const x = w/2+(i%20-9.5)*d, v = y+27+Math.floor(i/20)*16;
        tile(c,x-d*.45,v-7,d*.9,14,exposed?'two':'one',right ? .88 : .11,1.5);
        if(right) label(c,'✓',x,v,'paper',10);
      }
      label(c,count+' exposed + '+(a-count)+' clean = '+a+' correct',w/2,y+115);
    }
    return 'Clean accuracy can lie anywhere from <b>'+pct(lo)+'</b> to <b>'+pct(hi)+'</b> given these two numbers alone.';
  },{format:[percent,percent]});
}
