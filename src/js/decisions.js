// A known press, an unknown Bernoulli press, then a machine that wears out.
// All vectors are in the order Ready, Worn. Rewards arrive on transitions.
export const known=.55;
export const policies=['Greedy','ε = 0.1','UCB','Thompson','Bayes'];
export const horizons=[1,2,4,8,16,32,64];
export const settings=[null,.25,.5,.55,.8];
export const meanRate=(s,f)=>(1+s)/(2+s+f);
export const clairvoyant=(p,b=known)=>p===null?(1+b*b)/2:Math.max(p,b);
// P(Beta(s+1,f+1)>b) = P(Binomial(s+f+1,b)<=s) for integer s,f.
export function exceed(s,f,b=known){
  if(b<=0)return 1;
  if(b>=1)return 0;
  const n=s+f+1;
  let term=(1-b)**n,sum=term;
  for(let i=1;i<=s;i++){
    term*=((n-i+1)/i)*(b/(1-b));
    sum+=term;
  }
  return Math.min(1,sum);
}
export function pick(policy,s,f,t,opt,b=known) {
  const n=s+f,greedy=+(meanRate(s,f)>b+1e-12);
  if(policy===0)return greedy;
  if(policy===1)return .05+.9*greedy;
  if(policy===2)return +(n===0||s/n+Math.sqrt(2*Math.log(t)/n)>b);
  if(policy===3)return exceed(s,f,b);
  return +opt;
}
// Exact backward induction over posterior counts. Construct one optimal
// policy under the prior, then evaluate it unchanged in fixed-rate worlds.
export function plan(H,b=known) {
  const width=H+2,idx=(r,s,f)=>(r*width+s)*width+f;
  const size=width**3,values=new Float64Array(size),play=new Uint8Array(size);
  for(let r=1;r<=H;r++)for(let s=0;s<=H-r;s++)for(let f=0;f<=H-r-s;f++){
    const id=idx(r,s,f),p=meanRate(s,f);
    const stay=b+values[idx(r-1,s,f)];
    const tryNew=p*(1+values[idx(r-1,s+1,f)])+(1-p)*values[idx(r-1,s,f+1)];
    play[id]=+(tryNew>stay+1e-12);
    values[id]=play[id]?tryNew:stay;
  }
  return {idx,play,values,size,H,b};
}
export function evaluate(table,policy,truth) {
  const {H,b,idx,play,size}=table;
  const value=new Float64Array(size),uses=new Float64Array(size);
  for(let r=1;r<=H;r++)for(let s=0;s<=H-r;s++)for(let f=0;f<=H-r-s;f++){
    const i=idx(r,s,f),p=truth??meanRate(s,f);
    const q=pick(policy,s,f,H-r+1,play[i],b);
    const safe=idx(r-1,s,f),yes=idx(r-1,s+1,f),no=idx(r-1,s,f+1);
    value[i]=(1-q)*(b+value[safe])+q*(p*(1+value[yes])+(1-p)*value[no]);
    uses[i]=(1-q)*uses[safe]+q*(1+p*uses[yes]+(1-p)*uses[no]);
  }
  const i=idx(H,0,0);
  const regret=H*clairvoyant(truth,b)-value[i];
  return [value[i],uses[i],Math.abs(regret)<1e-12?0:regret];
}
export function study() {
  return horizons.map(h=>{
    const table=plan(h);
    return settings.map(p=>policies.map((_,i)=>evaluate(table,i,p)));
  });
}
// Rows contain [immediate expected reward, chance of next state Ready].
// First action in each state is Run. The second is Rest or Service.
export const machine=(wear=.25,cost=2)=>[[[4,1-wear],[2,1]],[[1,0],[-cost,1]]];
export const actionNames=[['Run','Rest'],['Run','Service']];
export const norm=x=>Math.max(...x.map(Math.abs));
export const diff=(x,y)=>x.map((z,i)=>z-y[i]);
export const gap=(x,y)=>norm(diff(x,y));
export const blend=(x,y,t)=>x.map((a,i)=>a+(y[i]-a)*t);
export const rows=(m,pi)=>m.map(([a,b],i)=>blend(a,b,pi[i]));
export function scores(m,v,g){
  return m.map(row=>row.map(([r,p])=>r+g*(p*v[0]+(1-p)*v[1])));
}
export function backup(m,v,g,pi=null){
  return scores(m,v,g).map(([a,b],s)=>pi===null?Math.max(a,b):a+pi[s]*(b-a));
}
export const improve=(m,v,g,pi=[0,0])=>scores(m,v,g).map(([a,b],s)=>Math.abs(a-b)<1e-10?pi[s]:+(b>a));
export function solve(m,pi,g) {
  const [[x,a],[y,b]]=rows(m,pi);
  // V_R - V_W = x-y + gamma*(a-b)*(V_R - V_W).
  const d=(x-y)/(1-g*(a-b)),v=(y+g*b*d)/(1-g);
  return [v+d,v];
}
export function policySteps(m,g,initial=[1,0]){
  const log=[];
  let pi=initial;
  for(let k=0;k<5;k++){
    const v=solve(m,pi,g),next=improve(m,v,g,pi);
    log.push({pi,v,next});
    if(gap(pi,next)===0)return log;
    pi=next;
  }
  throw Error('Policy improvement did not stabilise');
}
export function iterate(m,g,n,v=[0,0]){
  for(let j=0;j<n;j++)v=backup(m,v,g);
  return v;
}
export function occupancy(m,pi,g,start){
  const [[,a],[,b]]=rows(m,pi);
  const p=((1-g)*start+g*b)/(1-g*(a-b));
  return [p,1-p];
}
