import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot} from '../press.js';
import {learning} from '../learned-values.js';
import {both,checkpoint} from '../returns.js';

// One lattice column per seven pixels. Stack close values together to avoid
// hiding some outcomes behind others, and use colour for the sign of each original difference.
export function swarm(d,w) {
  const unit=(w-34)/24,occupied=new Map();
  return [...d].sort((a,b)=>Math.abs(a)-Math.abs(b)).map(v=>{
    const k=v*unit/7;
    const candidates=Array.from({length:4},(_,i)=>Math.round(k)-1.5+i);
    const best=candidates.map(x=>({x,n:occupied.get(x)||0}))
      .sort((a,b)=>a.n-b.n||Math.abs(a.x-k)-Math.abs(b.x-k))[0];
    occupied.set(best.x,best.n+1);
    return [w/2+best.x*7,155-best.n*7,v];
  });
}

export default function(fig) {
  exhibit(fig,235,(c,w,h,[t],[u])=>{
    const {d,m,se}=both(learning[+u],t),x=a=>17+(w-34)*(a+12)/24;
    centred(c,'Q loss minus Double Q loss',w/2,14);
    stroke(c,[x(0),32],[x(0),201],'ink-3',1,true);
    for(const [a,b,v] of swarm(d,w))spot(c,a,b,v>0?'one':v<0?'two':'ink-3',2.8);
    for(const k of [-10,0,10])centred(c,String(k),x(k),171,'ink-2',11);
    stroke(c,[x(m-1.96*se),189],[x(m+1.96*se),189],'three',3);spot(c,x(m),189,'three',4);
    centred(c,'Q better',w*.22,219);centred(c,'Double better',w*.75,219);
    const q=d.filter(v=>v<0).length,a=d.filter(v=>v>0).length;
    return 'Q better on '+q+' seeds, Double better on '+a+', tied on '+(d.length-q-a)+'. Paired mean <b>'+num(m,4)+'</b>, standard error '+num(se,4)+'. Approximate interval ['+num(m-1.96*se,3)+', '+num(m+1.96*se,3)+'].';
  },{format:[checkpoint]});
}
