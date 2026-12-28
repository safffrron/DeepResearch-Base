import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {pct,bar} from '../press.js';
import {power} from '../letters.js';
export function schedule(n,a) {
  let missed=1,visits=0;
  for(let t=1;t<=n;t++){
    const p=.5/t**a;
    missed*=1-p;visits+=p;
  }
  return {missed,visits,last:.5/n**a};
}
export default function(fig) {
  exhibit(fig,150,(c,w,h,[k],[a])=>{
    const n=2**k,s=schedule(n,+a);
    bar(c,w,26,'Last step',s.last,pct(s.last),'one');
    bar(c,w,74,'Untried',s.missed,pct(s.missed),'two');
    bar(c,w,121,'Tried',1-s.missed,pct(1-s.missed),'three');
    return 'Expected visits from the exploration coin alone <b>'+num(s.visits,3)+'</b>. Last-step chance '+num(100*s.last,6)+'%.';
  },{format:[power]});
}
