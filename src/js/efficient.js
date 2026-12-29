// Accounting and small counterexamples for Efficiency.
import {roundTo} from './scaling.js';
export const power=t=>String(2**t);
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const sum=a=>a.reduce((x,y)=>x+y,0);
export function grid(b,sym,lo=-.5,hi=3){
  const max=sym?2**(b-1)-1:2**b-1,min=sym?-max:0;
  const s=sym?Math.max(-lo,hi)/max:(hi-lo)/max;
  const z=sym?0:clamp(roundTo(-lo/s,1),min,max);
  const code=x=>clamp(roundTo(x/s,1)+z,min,max);
  const value=x=>s*(code(x)-z);
  return {min,max,s,z,code,value};
}
export const weights=[.13,-.21,.29,-.33,.54,-.68,.79,-.84,1.3,-1.1,1.9,-1.7,2.1,-2.7,3.2,-6.8];
export function groups(k,cap){
  const q=[],scales=[];
  for(let i=0;i<weights.length;i+=k){
    const v=weights.slice(i,i+k);
    const top=Math.min(cap,Math.max(...v.map(Math.abs)));
    const a=grid(4,true,-top,top);
    q.push(...v.map(a.value));scales.push(a.s);
  }
  return {q,scales,mse:sum(q.map((x,i)=>(x-weights[i])**2))/16};
}
export const distortion=(e,f,r)=>e*e+f*f+2*e*f*r;
export function ste(w,rate,n){
  const a=[w];
  for(let i=0;i<n;i++){
    const z=a.at(-1);
    a.push(z-rate*(clamp(roundTo(z,1),-2,2)-1.3)*(Math.abs(z)<=2?1:0));
  }
  return a;
}
export function packing(n,b,k){
  const groups=Math.ceil(n/k),body=Math.ceil(n*b/8),overhead=2*groups;
  return {groups,body,overhead,effective:8*(body+overhead)/n};
}
export const maskValues=[.8,-.1,.7,.9,-.05,.15,-.2,.25];
export function sparseMask(k,pattern){
  const mask=maskValues.map(()=>false);
  for(let i=0;i<8;i+=pattern?4:8){
    const idx=Array.from({length:pattern?4:8},(_,j)=>i+j);
    idx.sort((a,b)=>Math.abs(maskValues[b])-Math.abs(maskValues[a]));
    idx.slice(0,pattern?2:k).forEach(j=>mask[j]=true);
  }
  return {mask,error:sum(maskValues.map((v,i)=>mask[i]?0:v*v))};
}
export function csr(m,n,d,b){
  const entries=Math.round(m*n*d),dense=m*n*b,values=entries*b,indices=4*(entries+m+1);
  return {entries,dense,values,indices,ratio:(values+indices)/dense};
}
export const spectrum=[9,6,4,3,2,1,.5,.25];
export function rank(r){
  const total=sum(spectrum.map(t=>t*t)),lost=sum(spectrum.slice(r).map(t=>t*t));
  return {lost,error:Math.sqrt(lost),energy:1-lost/total,cost:16*r};
}
export function cache(l,h,d,b,t,n=1){
  const per=2*l*h*d*b;
  return {per,seq:per*t,total:n*per*t,read:per*t*n};
}
export function pages(a,b,p,block,shared){
  // a common prefix of p tokens. a and b are private suffix lengths.
  const n=Math.ceil((p+a)/block),m=Math.ceil((p+b)/block);
  const saved=shared?Math.floor(p/block):0;
  const allocated=(n+m-saved)*block;
  return {n,m,saved,allocated,slack:allocated-(2*p+a+b-saved*block)};
}
export function remove(m,u,v){
  const full=(1-m)*u+m*v;
  return {full,now:u,error:Math.abs(full-u),bound:2*m};
}
export const pairs=(n,w)=>n<=w?n*(n+1)/2:w*n-w*(w-1)/2;
export const span=(n,w,l)=>Math.min(n,1+(w-1)*l);
export function roof(batch,context,bandwidth,peak){
  // 7B parameters, 4-bit ideal payload, 32 layers, 8 KV heads, 32 query heads.
  const weights=3.5e9,kv=cache(32,8,128,2,context,batch).total;
  const flops=batch*(14e9+4*32*32*128*context);
  const memory=(weights+kv)/bandwidth/1e6,compute=flops/peak/1e9;
  return {weights,kv,flops,memory,compute,ms:Math.max(memory,compute)};
}
export const jobs=[8,1,1,2,6,1,2,1];
export function schedule(k,dynamic,work=jobs){
  const start=[],end=[],lane=[],next=Array(k).fill(0);
  for(let i=0;i<work.length;i++){
    if(!dynamic&&i%k===0)next.fill(Math.max(...next));
    const j=next.indexOf(Math.min(...next));
    start.push(next[j]);lane.push(j);end.push(next[j]+=work[i]);
  }
  const time=Math.max(...end);
  return {start,end,lane,time,busy:sum(work)/(k*time),mean:sum(end)/work.length};
}
export function queue(r,s){
  return {mean:s/(1-r),tail:Math.log(20)*s/(1-r),number:r/(1-r)};
}
export function speculate(p,q){
  const shared=p.map((v,i)=>Math.min(v,q[i])),alpha=sum(shared);
  const left=p.map((v,i)=>v-shared[i]);
  const correction=1-alpha<1e-12?null:left.map(x=>x/(1-alpha));
  return {shared,alpha,correction};
}
export const advance=(a,k)=>sum(Array.from({length:k+1},(_,i)=>a**i));
