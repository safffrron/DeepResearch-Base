import { ruleLine } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
import { plot, spot, path, pct } from '../press.js';
import { percent } from '../letters.js';
export function reports(b,s,history){
  const a=[b];
  let z=Math.log(b/(1-b));
  const step=Math.log(s/(1-s));
  for(const q of history){
    z+=(q?-1:1)*step;a.push(1/(1+Math.exp(-z)));
  }
  return a;
}
export default function(fig){
  const history=[];
  exhibit(fig,219,(c,w,h,[p,u])=>{
    const {x,y}=plot(c,w,h-23,[0,12,0,1],'','');
    const a=reports(p/100,u/100,history);
    if (history.length<12) {
      for (const q of [0,1]) {
        const next=reports(p/100,u/100,[...history,q]).at(-1), ink=q?'two':'one';
        ruleLine(c,[x(history.length),y(a.at(-1))],[x(history.length+1),y(next)],ink,1.5,true);
        spot(c,x(history.length+1),y(next),ink,3);
      }
    }
    if(a.length>1)path(c,a.map((v,i)=>[x(i),y(v)]),'ink-3');
    a.forEach((v,i)=>spot(c,x(i),y(v),i===0?'three':history[i-1]?'two':'one',3.5));
    for (const [i,q] of history.entries()) centred(c,q?'A':'B',x(i+1),h-24,q?'two':'one',10);
    centred(c,'Posterior chance of Blue',w/2,10);
    return (history.length?history.map(q=>q?'A':'B').join(' · '):'No reports yet')+'. Blue <b>'+pct(a.at(-1))+'</b>. '+(history.length===12?'Reset to try another path.':'');
  },{format:[percent,percent],action(i){if(i===2)history.length=0;else if(history.length<12)history.push(i);}});
}
