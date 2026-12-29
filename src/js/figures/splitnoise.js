// Frequencies below are cycles per 1024 samples. Both estimates use the same noise.
import { num } from '../kit.js';
import { bell } from '../waves.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag, tile } from '../explore.js';

const N=1024, B=128, wave=(f,i)=>Math.cos(2*Math.PI*i*f/N);
function records() {
  let state=4711;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  return series(B,()=>Float64Array.from({length:N},()=>bell(random)));
}
let noise;
const models=new Map();
export function plan(L,overlap,box=false) {
  const hop=L*(1-overlap),starts=series(1+Math.floor((N-L)/hop),j=>j*hop);
  const window=series(L,n=>box?1:(1-Math.cos(2*Math.PI*n/L))/2);
  const energy=window.reduce((t,v)=>t+v*v,0);
  function at(f) {
    const re=window.map((v,n)=>v*wave(f,n));
    const im=window.map((v,n)=>v*Math.sin(2*Math.PI*n*f/N));
    return xs=>{
      let power=0;
      for (const j of starts) {
        let x=0,y=0;
        for(let n=0;n<L;n++){x+=xs[j+n]*re[n];y+=xs[j+n]*im[n]}
        power+=x*x+y*y;
      }
      return power/(starts.length*energy);
    };
  }
  return {at,starts};
}
export function model(L,overlap,box=false) {
  const key=[L,overlap,box].join();
  if(models.has(key))return models.get(key);
  noise??=records();
  const {at,starts}=plan(L,overlap,box);
  const values=noise.map(at(240)),mean=values.reduce((a,b)=>a+b,0)/B;
  const variance=values.reduce((s,x)=>s+(x-mean)**2,0)/(B-1);
  const cached=new Map();
  function spectrum(i){
    if(!cached.has(i)){
      const sample=noise[i].map((v,n)=>v+.85*wave(128,n)+.85*wave(136,n));
      const ys=series(41,j=>at(112+j)(sample));
      const dip=ys[20]<Math.min(ys[16],ys[24]);
      cached.set(i,{ys,dip});
    }
    return cached.get(i);
  }
  const result={spectrum,values,variance,mean,starts};
  models.set(key,result);return result;
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,413,(c,w,h,[power,trial],[ov])=>{
    const L=2**power, overlap=Number(ov)/100, i=trial-1;
    const raw=model(1024,0,true),avg=model(L,overlap);
    const a=raw.spectrum(i),b=avg.spectrum(i);
    const X=t=>24+(w-48)*t/40,Y=p=>203-99*Math.log10(1+p)/Math.log10(1+Math.max(...a.ys,...b.ys));
    label(c,'One record   ·   '+avg.starts.length+' Hann windows',w/2,15,'ink-strong',14);
    for(const j of avg.starts) {
      const x=18+j*(w-36)/N,y=32+((j/(L*(1-overlap)))%4)*10;
      tile(c,x,y,L*(w-36)/N-1,8,'one',.48);
    }
    label(c,'Power   ·   log (1 + P)',w/2,87,'ink-2',12);
    for(const t of [0,8,16,24,32,40])label(c,String(112+t),X(t),220,'ink-3',11);
    ruleLine(c,[X(0),203],[X(40),203]);
    for(const t of [16,24])ruleLine(c,[X(t),98],[X(t),203],'ink-3',1,true);
    for(const [line,ink] of [[a,'two'],[b,'one']]){
      curve(c,line.ys.map((p,j)=>[X(j),Y(p)]),ink,1.9);
      for(const t of [16,20,24])pin(c,X(t),Y(line.ys[t]),ink,3.4);
    }
    label(c,'Noise power at 240   ·   128 trials',w/2,253,'ink-strong',13);
    const peak=Math.max(...avg.values,...raw.values),U=j=>17+j*(w-34)/(B-1),V=x=>340-66*x/peak;
    ruleLine(c,[U(0),V(1)],[U(B-1),V(1)],'ink-3',1,true);
    for(const [set,ink] of [[raw,'two'],[avg,'one']]){
      set.values.forEach((p,j)=>pin(c,U(j),V(p),ink,1.9));
      pin(c,U(i),V(set.values[i]),ink,4);
    }
    ruleLine(c,[U(i),270],[U(i),360],'ink-3',1,true);
    drag(c,[U(i),356],'one',x=>setRange(fig,1,1+(B-1)*(x-17)/(w-34)));
    tag(c,'Raw  '+num(raw.variance,3),w/2-57,390,109,'two');
    tag(c,'Hann  '+num(avg.variance,3),w/2+57,390,109,'one');
    return 'Trial '+trial+'. Midpoint dip in the raw spectrum <b>'+(a.dip?'yes':'no')+'</b>, with Hann <b>'+(b.dip?'yes':'no')+
      '</b>. Noise-only sample variance over 128 trials changes from '+num(raw.variance,4)+' to <b>'+num(avg.variance,4)+
      '</b>. The Hann mean is '+num(avg.mean,3)+' against a true value of 1.';
  },{format:[p=>String(2**p)],action:(i,[p,t])=>{
    if(!i)setRange(fig,1,t%B+1);
    else setRange(fig,0,[0,6,8,10][i]);
  }});
}
