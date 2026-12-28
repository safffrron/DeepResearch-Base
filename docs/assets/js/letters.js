// Small probability calculations for the chapter on language models.
import {num} from './kit.js';
export const sigmoid=z=>1/(1+Math.exp(-z));
export const logit=p=>Math.log(p)-Math.log1p(-p);
export const sum=a=>a.reduce((s,v)=>s+v,0);
export const avg=a=>sum(a)/a.length;
export const softplus=x=>Math.max(x,0)+Math.log1p(Math.exp(-Math.abs(x)));
export function softmax(values,temp=1) {
  const m=Math.max(...values), unnorm=values.map(x=>Math.exp((x-m)/temp)), z=sum(unnorm);
  return unnorm.map(v=>v/z);
}
export const kl=(a,b)=>sum(a.map((p,i)=>p>0?p*(Math.log(p)-Math.log(b[i])):0));
export const binaryKL=(a,b)=>kl([a,1-a],[b,1-b]);
export const power=k=>String(2**k);
export const percent=k=>num(k,0)+'%';
export const printable=k=>num(k/10,1);
