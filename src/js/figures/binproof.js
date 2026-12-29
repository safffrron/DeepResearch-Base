import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, ruleLine, pin } from '../explore.js';
import { generator } from './foldkin.js';

export function wilson(k,n){
  const z=1.96,p=k/n,h=z*z/n,m=(p+h/2)/(1+h),s=z*Math.sqrt((p*(1-p)+h/4)/n)/(1+h);
  return [Math.max(0,m-s),Math.min(1,m+s)];
}
export function days(n,seed){
  const rng=generator(seed);
  return series(120,()=>series(n,()=>+(rng()<.8)).reduce((s,x)=>s+x,0));
}
export default function(fig){
  let seed=840;
  exhibit(fig,308,(c,w,h,_,[size,mode])=>{
    const n=+size,counts=days(n,seed),k=mode==='fixed'?.6*n:counts[0];
    const [lo,hi]=wilson(k,n),x=v=>19+(w-38)*v;
    label(c,'All forecasts said 80%',w/2,15);
    ruleLine(c,[x(.8),31],[x(.8),261],'two',1.7,true);
    ruleLine(c,[x(0),68],[x(1),68]);
    ruleLine(c,[x(lo),68],[x(hi),68],'one',4.5);
    for(const v of [lo,hi])ruleLine(c,[x(v),59],[x(v),77],'one',2);
    pin(c,x(k/n),68,'ink-strong',5);
    label(c,k+' successes in '+n,w*.4,43);
    for(let v=0;v<=10;v+=2)label(c,num(v/10,1),x(v/10),94);
    label(c,'120 fresh bins · 95% intervals',w/2,123);
    let total=0;
    counts.forEach((a,i)=>{
      const [l,r]=wilson(a,n),hit=l<=.8&&r>=.8;
      total+=+hit;
      const y=142+i;
      ruleLine(c,[x(l),y],[x(r),y],hit?'ink-3':'four',.8);
      pin(c,x(a/n),y,hit?'one':'four',1);
    });
    label(c,total+' cover · '+(120-total)+' miss',w/2,288);
    return 'Observed rate '+num(k/n,3)+'. Wilson interval <b>['+num(lo,3)+', '+num(hi,3)+']</b>. Absolute gap '+num(Math.abs(k/n-.8),3)+
      '. Brier score '+num((k*.04+(n-k)*.64)/n,3)+'.';
  },{action(){seed+=413;}});
}
