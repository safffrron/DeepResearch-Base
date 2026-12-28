// Small finite distributions for Reasoning, retrieval and agents.
import {sum,sigmoid,logit} from './letters.js';
export const choose=(n,k)=>{
  if(k<0||k>n)return 0;
  let z=1;
  for(let i=1;i<=Math.min(k,n-k);i++)z=z*(n+1-i)/i;
  return z;
};
export const chances=(n,p)=>Array.from({length:n+1},(_,i)=>choose(n,i)*p**i*(1-p)**(n-i));
export function codebook(k,n,e) {
  return sigmoid((2*k-n)*logit(1-e));
}
export const majority=(n,p,shared=0)=>shared*p+(1-shared)*sum(chances(n,p).slice(Math.floor(n/2)+1));
export function firstPass(n,p,s,f) {
  const a=p*s+(1-p)*f,hit=1-(1-a)**n,precision=a?p*s/a:0;
  return {oracle:1-(1-p)**n,hit,precision,correct:hit*precision};
}
export const signTest=(a,b)=>Math.min(1,2*sum(chances(a+b,.5).slice(0,Math.min(a,b)+1)));
export const rates=(gap,bias)=>[sigmoid(gap+bias),sigmoid(gap-bias)];
export function nextAnswer(p,a,b){
  return {masked:p,conditional:p*a/(p*a+(1-p)*b),accept:p*a+(1-p)*b};
}
