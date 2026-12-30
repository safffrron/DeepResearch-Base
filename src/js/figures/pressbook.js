import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit } from '../waymarks.js';
import { series, label, tile, pin, ruleLine, tag } from '../explore.js';
import { sum } from '../letters.js';

export function tape(n,seed){
  const r=randomFrom('press order '+seed);
  return series(n,t=>{
    const mu=t<n/2?[.8,.2]:[.2,.8];
    return {mu,out:mu.map(p=>Number(r()<p))};
  });
}
export function ledger(rows,arms) {
  const chosen=sum(arms.map((a,t)=>rows[t].mu[a]));
  const earned=sum(arms.map((a,t)=>rows[t].out[a]));
  const fixed=Math.max(...[0,1].map(i=>sum(arms.map((_,t)=>rows[t].mu[i]))));
  const hindsight=Math.max(...[0,1].map(i=>sum(arms.map((_,t)=>rows[t].out[i]))));
  return {chosen,earned,staticGap:fixed-chosen,dynamic:.8*arms.length-chosen,actual:fixed-earned,paired:hindsight-earned};
}
export default function(fig) {
  let seed=1;
  exhibit(fig,260,(c,w,h,[when])=>{
    const rows=tape(12,seed),arms=rows.map((_,i)=>Number(i>=when)),q=ledger(rows,arms);
    const dx=(w-34)/12, X=i=>29+(i+.5)*dx;
    label(c,'A first, then B',w/2,15);
    rows.forEach((a,i)=>{
      for(let j=0;j<2;j++){
        const y=60+45*j,x=X(i),active=arms[i]===j;
        tile(c,x-dx*.44,y-16,dx*.88,32,j?'two':'one',active?.28:.05);
        if(a.out[j])pin(c,x,y,active?'ink-strong':'ink-3',active?4.5:2.6);
        else ruleLine(c,[x-3,y],[x+3,y],active?'ink-strong':'ink-3',1.2);
        if(active)ruleLine(c,[x-dx*.4,y+17],[x+dx*.4,y+17],j?'two':'one',2.3);
      }
    });
    label(c,'A',12,60,'one');label(c,'B',12,105,'two');
    ruleLine(c,[X(5.5),32],[X(5.5),134],'four',1.2,true);
    label(c,'Rates swap after six jobs',w/2,149,'ink-2',11);
    tag(c,'Fixed  '+num(q.staticGap,1),w*.25,188,Math.min(138,w*.46));
    tag(c,'Dynamic  '+num(q.dynamic,1),w*.75,188,Math.min(138,w*.49),'two');
    label(c,'Shortfall on mean rewards',w/2,229);
    return when+' on A · Expected yield <b>'+num(q.chosen,1)+'</b>, actual <b>'+q.earned+'</b>. Fixed mean minus actual '+num(q.actual,1)+' · Best realised fixed arm minus actual '+q.paired+' · Tape '+seed+'.';
  },{action:i=>{seed=i?1:seed+1;}});
}
