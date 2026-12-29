import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, series, tile, pin, ruleLine } from '../explore.js';

export const generator=start=>()=>((start=(Math.imul(start,1664525)+1013904223)>>>0)+.5)/4294967296;
export function folds(grouping){
  const n=grouping==='source'?12:grouping==='pair'?24:48;
  const a=series(n,i=>+(i<n/2)),rng=generator(411);
  for(let i=n-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return series(12,i=>series(4,j=>a[Math.floor((4*i+j)*n/48)]));
}
export function study(method,omit,seed=0){
  const split=folds(method),rng=generator(2841);
  const data=split.map((fold,i)=>{
    const flag=i===2||i===9,leak=fold.some(v=>v!==fold[0]);
    const base=.42+.35*rng(),diff=.25*(rng()-.5)-.05+(flag?.28:0);
    const pairs=series(5,()=>fold.map((v,j)=>{
      const u=rng(),a=+(u<base);
      const b=+(u<base+diff+(leak?.14:0)+(fold[j^1]!==v?.13:0));
      return [a,b];
    }));
    const gap=pairs.map(rows=>25*rows.reduce((s,[a,b])=>s+b-a,0));
    return {fold,flag,leak,gap,pairs,d:seed?gap[seed-1]:mean(gap)};
  });
  const kept=data.filter(q=>!omit||!q.flag),d=kept.map(q=>q.d);
  const boot=generator(551);
  const sims=series(999,()=>mean(series(d.length,()=>d[Math.floor(d.length*boot())]))).sort((a,b)=>a-b);
  return {data,sims,estimate:mean(d),bySeed:series(5,j=>mean(kept.map(q=>q.gap[j])))};
}
export default function(fig){
  exhibit(fig,362,(c,w,h,[seed],[mode,remove])=>{
    const omit=remove==='omit',a=study(mode,omit,seed);
    const dx=Math.min(28,(w-118)/4),cx=(w-4*dx)/2;
    label(c,'Source',31,14);label(c,'Test fold',w/2,14);label(c,'B − A',w-36,14);
    a.data.forEach(({fold,flag,leak,d},i)=>{
      const y=38+18*i,drop=omit&&flag;
      label(c,'D'+(i+1)+(flag?' *':''),31,y,flag?'four':'ink-2',11);
      fold.forEach((v,j)=>tile(c,cx+j*dx+(j<2?-1:2),y-6,dx-2,12,v?'one':'two',drop?.15:.9));
      if(leak&&!drop)pin(c,cx-9,y,'four',2.6);
      label(c,drop?'out':num(d,seed?0:1),w-36,y,drop?'ink-3':'ink-strong',11);
    });
    const lo=Math.min(-5,...a.sims),hi=Math.max(5,...a.sims),x=v=>20+(w-40)*(v-lo)/(hi-lo);
    label(c,'999 paired source resamples',w/2,265);
    a.sims.forEach((v,i)=>pin(c,x(v),287+3*(i%9),'ink-3',1));
    ruleLine(c,[x(0),280],[x(0),323],'four',1.4,true);
    ruleLine(c,[x(a.sims[24]),322],[x(a.sims[974]),322],'one',3);
    pin(c,x(a.estimate),322,'ink-strong',4);
    label(c,num(lo,0),21,345);label(c,'points',w/2,345);label(c,num(hi,0),w-21,345);
    return 'B − A <b>'+num(a.estimate,2)+' points</b>. Paired 95% interval ['+num(a.sims[24],2)+', '+num(a.sims[974],2)+
      ']. Five run gaps '+a.bySeed.map(v=>num(v,1)).join(', ')+'.';
  },{format:[s=>s?'Run '+s:'All five']});
}
