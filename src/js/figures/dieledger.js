import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, tile, curve, series } from '../explore.js';

export const rolls=[3,1,5,2,6,6,4,6,6,6,5,6,2,1,4];
export const emit=x=>[1/6,x===6?.5:.1];
export function smooth(xs) {
  let log=0,f=1/3,raw=1;
  const rows=xs.map((x,t)=>{
    const prior=t?.05*(1-f)+.9*f:f,[a,b]=emit(x),s=(1-prior)*a+prior*b;
    f=prior*b/s;log+=Math.log(s);raw*=s;
    return {f,s,log,raw,x};
  });
  let u=1,v=1;
  for(let t=rows.length-1;t>=0;t--){
    const r=rows[t],[a,b]=emit(r.x);
    r.posterior=r.f*v;r.sum=(1-r.f)*u+r.f*v;
    [u,v]=[(.95*a*u+.05*b*v)/r.s,(.1*a*u+.9*b*v)/r.s];
  }
  return rows;
}
export default function(fig) {
  exhibit(fig,269,(c,w,h,[step],[future])=>{
    const xs=series(1200,i=>rolls[i%15]);
    if(future==='six')xs.fill(6,step,step+5);
    if(future==='one')xs.fill(1,step,step+5);
    const rows=smooth(xs),i=step-1,row=rows[i],start=Math.min(Math.max(0,i-7),rows.length-15),d=(w-22)/15;
    const x=t=>11+(t-start+.5)*d,y=p=>192-p*112;
    label(c,'Roll '+step+' of 1,200',w/2,15);
    tile(c,x(i)-d/2,30,d,169,'ink-3',.15);
    for(let j=start;j<start+15;j++)label(c,xs[j],x(j),48,xs[j]===6?'two':'ink-strong');
    for(const v of [0,.5,1])ruleLine(c,[11,y(v)],[w-11,y(v)],'ink-3',1,true);
    for(const [k,ink] of [['posterior','two'],['f','one']]){
      curve(c,series(15,t=>[x(t+start),y(rows[t+start][k])]),ink,2);
      pin(c,x(i),y(row[k]),ink,4);
    }
    label(c,'Filtered '+num(row.f,3),w*.25,218,'one');
    label(c,'Smoothed '+num(row.posterior,3),w*.75,218,'two');
    label(c,'P(loaded) · guide lines 0, ½, 1',w/2,248);
    return 'Prefix factor '+num(row.s,5)+', raw product <b>'+(row.raw?row.raw.toExponential(2):'0')+
      '</b>, log evidence <b>'+num(row.log,2)+'</b>. Full log evidence '+num(rows.at(-1).log,2)+'.';
  });
}
