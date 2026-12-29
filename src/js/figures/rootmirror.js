import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, series, pin, curve, ruleLine, tile } from '../explore.js';
import { bell } from '../waves.js';
import { acf, randomStream } from './pathmean.js';

export function seriesMA(rng,n) {
  const z=series(n+1,()=>bell(rng));
  return series(n,i=>z[i+1]+.5*z[i]);
}
// Finite-history Gaussian prediction, including uncertainty about the initial shock.
export function predict(xs,t,s) {
  let m=0,p=s;
  return xs.map(x=>{
    const forecast=t*m,v=s+t*t*p;
    m=s*(x-forecast)/v;
    p=s-s*s/v;
    return forecast;
  });
}
export function study(seed,n) {
  const xs=seriesMA(randomStream(seed),n+48),train=xs.slice(0,n),r=acf(train,1,0);
  const t=2*r/(1+Math.sqrt(Math.max(0,1-4*r*r)));
  const ma=Math.abs(r)>.5?null:predict(xs,t,1);
  const ar=xs.map((_,i)=>i?r*xs[i-1]:0);
  const loss=pred=>Math.sqrt(mean(xs.slice(n).map((v,i)=>(v-pred[i+n])**2)));
  const rng=randomStream(517),trials=series(200,()=>acf(seriesMA(rng,n),1,0));
  return {xs,r,t,ma,ar,trials,scoreMA:ma?loss(ma):null,scoreAR:loss(ar)};
}
export default function(fig) {
  let seed=724;
  exhibit(fig,350,(c,w,h,[n,k],[mode])=>{
    const {xs,r,t,ma,ar,trials,scoreMA,scoreAR}=study(seed,n);
    const a=mode==='small'?.5:2,x=u=>17+(w-34)*u;
    label(c,'Initial error after '+k+' steps',w/2,13);
    ruleLine(c,[x(0),61],[x(1),61]);
    // Signed log scale keeps the exploding and shrinking sequences visible.
    const point=i=>[x(i/12),61-(-1)**i*2.7*Math.log2(1+a**i)];
    curve(c,series(k+1,point),'two',1.6);
    series(k+1,i=>pin(c,...point(i),'two',2.8));
    label(c,'Lag 1 across 200 training sets',w/2,114);
    const u=v=>x((v+1)/2);
    tile(c,u(-.5),134,u(.5)-u(-.5),47,'three',.10);
    trials.forEach((v,i)=>pin(c,u(v),138+i%9*4.5,Math.abs(v)>.5?'four':'one',1.7));
    ruleLine(c,[u(r),129],[u(r),185],'ink-strong',2);
    for(const v of [-.5,0,.5])label(c,v,u(v),198);
    const oracle=predict(xs,a,mode==='small'?1:.25);
    const max=Math.max(1,...xs.slice(n).map(Math.abs)),pt=(i,v)=>[x(i/47),283-45*v/max];
    label(c,'48 held out · observed and predicted',w/2,223,'ink-2',w<310?11:12);
    ruleLine(c,[x(0),283],[x(1),283]);
    const line=(q,ink,width)=>curve(c,q.slice(n).map((v,i)=>pt(i,v)),ink,width);
    line(xs,'ink-3',1.6);line(ar,'two',1.4);
    if(ma)line(ma,'one',2);
    return 'Known θ = '+a+'. First test forecast '+num(oracle[n],3)+'. A unit error becomes <b>'+num((-a)**k,5)+'</b>. '+trials.filter(v=>Math.abs(v)>.5).length+
      '/200 training correlations have no MA solution. Here r = '+num(r,3)+'. '+(ma?
      'Fitted θ = '+num(t,3)+'. Test RMSE, MA <b>'+num(scoreMA,3)+'</b>, AR <b>'+num(scoreAR,3)+'</b>.':
      'Moment fit failed. Only AR is shown, RMSE '+num(scoreAR,3)+'.');
  },{action(i){seed=i?724:seed+311;}});
}
