import { series, tile, label } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { power, percent } from '../letters.js';
import { firstPass } from '../counter.js';
export default function(fig) {
  const deal = () => series(256, () => [Math.random(),Math.random()]);
  let draws = deal();
  // A height transition would leave the canvas one frame behind a budget change.
  fig.querySelector('canvas').style.transitionProperty = 'none';
  exhibit(fig,() => 121 + 17 * Math.ceil(2 ** Number(fig.querySelector('input').value) / 16),(c,w,h,[k,t,s,f])=>{
    const r=firstPass(2**k,t/100,s/100,f/100);
    const n = 2**k, cols = Math.min(16,n), cell = Math.min(27,(w-8)/cols);
    const ok = draws.slice(0,n).map(d=>d[0]<t/100);
    const first = ok.findIndex((v,i)=>draws[i][1]<(v?s:f)/100);
    const verdict = first<0 ? 'No answer' : 'Stopped at '+(first+1)+' · '+(ok[first]?'correct':'wrong');
    label(c,verdict,w/2,15,'ink-strong',14);
    ok.forEach((v,i)=>{
      const x = w/2+(i%cols-(cols-1)/2)*cell, y = 46+Math.floor(i/cols)*17;
      const chosen = i===first, faded = first>=0 && i>first;
      const ink = v?'three':'two';
      tile(c,x-cell*.46,y-8,cell*.92,16,chosen?'ink-strong':ink,chosen?1:faded ? .055 : .2);
      c.save(); c.globalAlpha = faded ? .45 : 1;
      label(c,v?'✓':'×',x,y,chosen?'paper':ink,12);
      c.restore();
    });
    const y = 46+17*Math.ceil(n/cols);
    label(c,ok.some(Boolean)?'Budget contains a solution':'No solution in this budget',w/2,y+6);
    label(c,'Exists  '+pct(r.oracle)+'    ·    Accepted  '+pct(r.hit),w/2,y+34,'ink-2');
    label(c,'Returned correct  '+pct(r.correct),w/2,y+55,'three');
    return verdict+'. A solution exists in '+pct(r.oracle)+' of budgets. Total accepted '+pct(r.hit)+', returned correct '+pct(r.correct)+'. No answer <b>'+pct(1-r.hit)+'</b>. Wrong reply <b>'+pct(r.hit-r.correct)+'</b>. '+(r.hit?'Among replies, <b>'+pct(r.precision)+'</b> are right.':'No accepted replies.');
  },{action:()=>{draws=deal();},format:[power,percent,percent,percent]});
}
