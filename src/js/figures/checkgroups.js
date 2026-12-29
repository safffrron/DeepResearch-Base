import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, series, pin, ruleLine } from '../explore.js';
import { randomStream } from './pathmean.js';

export const observed=[1,2,3,4,6,7,8,9];
export const spread=ys=>{const m=mean(ys);return mean(ys.map(y=>(y-m)**2));};
const choose=[1,10,45,120,210,252,210,120,45,10,1];
export function mass(y,a,b) {
  let p=choose[y];
  for(let i=0;i<10;i++)p*=(i<y?a+i:b+i-y)/(a+b+i);
  return p;
}
const centres=[.25,.5,.75];
export function weights(prior=false) {
  const w=centres.map(m=>prior?1:observed.reduce((p,y)=>p*mass(y,2*m,2-2*m),1));
  return w.map(x=>x/(3*mean(w)));
}
const pick=(rng,p)=>{
  let u=rng();
  for(let j=0;j<p.length;j++){u-=p[j];if(u<=0)return j;}
  return p.length-1;
};
export function forecast(y,partial) {
  return partial?weights().reduce((p,w,i)=>p+w*mass(y,2*centres[i],2-2*centres[i]),0):mass(y,41,41);
}
export function run(partial,kind) {
  const prior=kind==='prior',same=kind==='same',rng=randomStream(7642);
  const probs=weights(prior), laws=centres.map(m=>observed.map(k=>
    series(11,j=>mass(j,2*m+(same?k:0),2-2*m+(same?10-k:0)))));
  // Integer-shape gamma sums give an exact shared beta draw for each replica.
  const gamma=k=>{let s=0;for(let i=0;i<k;i++)s-=Math.log(rng());return s;};
  return series(2000,()=>{
    if(partial){
      const bank=laws[pick(rng,probs)];
      return bank.map(law=>pick(rng,law));
    }
    const a=prior?1:41,u=gamma(a),p=u/(u+gamma(a));
    return series(8,()=>{let k=0;for(let i=0;i<10;i++)k+=+(rng()<p);return k;});
  });
}

export default function(fig) {
  const cache=new Map();
  exhibit(fig,326,(c,w,h,[j],[model,kind])=>{
    const partial=model==='group',key=model+kind;
    if(!cache.has(key))cache.set(key,run(partial,kind));
    const data=cache.get(key),sim=data[j-1],t=spread(observed),values=data.map(spread);
    const at=values.filter(v=>v>=t).length;
    for(const [i,set] of [observed,sim].entries()){
      const x=w*(.25+i*.5),pitch=Math.min(14,(w-22)/20);
      label(c,i?'Replicated':'Observed',x,17,i?'two':'one');
      set.forEach((k,g)=>series(10,b=>pin(c,x+(b-4.5)*pitch,43+g*16,b<k?i?'two':'one':'ink-3',b<k?pitch*.36:pitch*.14)));
    }
    label(c,'Spread '+num(t),w*.25,181,'one');label(c,'Spread '+num(spread(sim)),w*.75,181,'two');
    const x=v=>20+(w-40)*v/25;
    label(c,'Spread in 2,000 replications',w/2,209);
    values.forEach((v,i)=>pin(c,x(v),237+i%13*4,v>=t?'four':'ink-3',1.15));
    ruleLine(c,[x(t),223],[x(t),298],'one',2.5);
    pin(c,x(spread(sim)),229,'two',4);
    for(let k=0;k<=25;k+=5)label(c,k,x(k),311);
    return '<b>'+at+' of 2,000</b> as dispersed as the observations. '+
      (kind==='prior'?'These draws use no observed counts.':'Fitted probability of nine in a new group of ten <b>'+num(100*forecast(9,partial),2)+'%</b>.');
  });
}
