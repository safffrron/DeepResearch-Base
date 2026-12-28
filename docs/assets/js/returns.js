// A short observed trajectory. The terminal state is number 2.
import {machine,occupancy,solve,scores} from './decisions.js';
import {sigmoid,avg,sum} from './letters.js';
export const states=[0,0,1,0,1,2],rewards=[4,4,-2,4,1],values=[10,5,0],g=.9;
export function targets(i,v=values,gamma=g){
  let paid=0,weight=1;
  return rewards.slice(i).map((r,t)=>{
    paid+=weight*r;weight*=gamma;
    return paid+weight*v[states[i+t+1]];
  });
}
export function mixWeights(n,l){
  return Array.from({length:n},(_,i)=>l**i*(i===n-1?1:1-l));
}
export const deltas=(v=values)=>rewards.map((r,i)=>r+g*v[states[i+1]]-v[states[i]]);
export function advantage(i,l,v=values){
  return sum(deltas(v).slice(i).map((x,j)=>x*(g*l)**j));
}
export function actor(z){
  const p=sigmoid(z),pi=[0,p],m=machine(),v=solve(m,pi,g),d=occupancy(m,pi,g,1);
  const q=scores(m,v,g)[1],grad=d[1]*p*(1-p)*(q[1]-q[0])/(1-g);
  return {p,v,d,q,grad};
}
export function both(runs,t){
  const d=runs[0].map((r,j)=>r[t][2]-runs[2][j][t][2]);
  const m=avg(d),se=Math.sqrt(avg(d.map(v=>(v-m)**2))/(d.length-1));
  return {d,m,se};
}
export const ticks=[64,256,1024,4096,16384];
export const checkpoint=v=>String(ticks[v]);
export const title=['Q','Expected','Double'];
