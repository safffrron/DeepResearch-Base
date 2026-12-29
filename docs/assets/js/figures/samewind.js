import { num } from '../kit.js';
import { exhibit,mean } from '../waymarks.js';
import { label, series, pin, ruleLine } from '../explore.js';
import { bell } from '../waves.js';
import { randomStream } from './pathmean.js';

const b=.65;
export function risks(n,a,coupled) {
  const ex=Math.exp(a), ey=(1+a/n)**n;
  const xx=Math.exp(2*a+b*b), yy=((1+a/n)**2+b*b/n)**n;
  const xy=coupled?ex*(1+(a+b*b)/n)**n:ex*ey;
  return {bias:ey-ex,rms:Math.sqrt(xx+yy-2*xy)};
}
export function pairs(seed,n,a,coupled) {
  const rng=randomStream(seed);
  const data=series(128,()=>{
    const d=series(256,()=>bell(rng)/16);
    const w=d.reduce((s,z)=>s+z,0);
    let value=1;
    for(let k=0;k<n;k++){
      let inc=0;
      for(let j=0;j<256/n;j++)inc+=d[k*256/n+j];
      value*=1+a/n+b*inc;
    }
    return [Math.exp(a-b*b/2+b*w),value];
  });
  // Shuffling the exact endpoints preserves both samples and the sample mean gap.
  return data.map(([x,y],i)=>[coupled?x:data[(i+1)%data.length][0],y]);
}
export default function(fig) {
  let seed=151;
  exhibit(fig,329,(c,w,h,[power,page],[noise,drift])=>{
    const shared=noise==='same',n=2**power,a=+drift,all=pairs(seed,n,a,shared),{bias,rms}=risks(n,a,shared);
    const v=all.slice((page-1)*16,page*16),lo=Math.min(0,...v.flat()),hi=Math.max(2,...v.flat());
    const x=u=>20+(w-40)*(u-lo)/(hi-lo);
    label(c,'Exact',w*.24,15,'one');label(c,'Euler',w*.76,15,'two');
    [0,1,2,3,4].forEach(i=>{
      const value=lo+(hi-lo)*i/4;
      ruleLine(c,[x(value),42],[x(value),292],'ink-3',.7,true);
      label(c,num(value,1),x(value),311);
    });
    v.forEach(([u,t],i)=>{
      const y=46+16*i;
      ruleLine(c,[x(u),y-2],[x(t),y+2],'ink-2',1.2);
      pin(c,x(u),y-2,'one',3.4);pin(c,x(t),y+2,'two',3.4);
    });
    const d=all.map(([u,t])=>t-u);
    return 'All 128 pairs, sample RMS '+num(Math.sqrt(mean(d.map(v=>v*v))),4)+', mean gap '+num(mean(d),5)+
      '. In the population, RMS <b>'+num(rms,4)+'</b>, mean bias <b>'+num(bias,5)+'</b>.';
  },{format:[v=>String(2**v)],action(){seed+=277;}});
}
