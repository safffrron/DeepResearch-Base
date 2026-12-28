// Logged orders. A batch has H independently printed labels. The target
// policy always uses the fine setting. No action changes the next state.
import {randomFrom} from './maze.js';
export const sizes=[64,256,1024],lengths=[1,2,4,6,8,10,12],rates=[.5,.75];
export const quality=.9;
export const estimators=['Full','Prefix','DR, 0.8','DR, 0.9','Local'];
export function exact(h,n,q,p=quality){
  const keep=q**h,noise=p*(1-p);
  function rms(base){
    let variance=0;
    for(let t=1;t<=h;t++){
      const r=q**(-t);
      variance+=r*noise+(1+2*(h-t))*(r-1)*(p-base)**2;
    }
    return Math.sqrt(variance/n)/h;
  }
  return {keep,expected:n*keep,empty:(1-keep)**n,errors:[
    Math.sqrt(((p*p+noise/h)/keep-p*p)/n),rms(0),rms(.8),rms(.9),
    Math.sqrt(((p*p+noise)/q-p*p)/(n*h))
  ]};
}
function streams(seed){
  return [randomFrom('action-log-'+seed),randomFrom('outcome-log-'+seed)];
}
// Store five running totals per horizon for a batch of real orders.
// The reward for each label is the indicator that it passed inspection.
export function sample(seed,q,n=1024){
  const [action,outcome]=streams(seed),items=lengths.map(()=>({count:0,paid:0,prefix:0,mass:0,local:0}));
  const output=[];
  let m=0;
  for(let i=1;i<=n;i++){
    let live=1,paid=0,prefix=0,mass=0,local=0,j=0;
    for(let t=1;t<=lengths.at(-1);t++){
      const fine=action()<q,y=+(outcome()<(fine?quality:.5));
      live=fine?live/q:0;paid+=y;
      prefix+=live*y;mass+=live;local+=fine?y/q:0;
      if(t===lengths[j]){
        const a=items[j++];a.count+=+(live>0);a.paid+=live*paid;
        a.prefix+=prefix;a.mass+=mass;a.local+=local;
      }
    }
    if(i===sizes[m]){
      m++;
      output.push(items.map((a,k)=>{
        const scale=i*lengths[k],dr=b=>b+(a.prefix-b*a.mass)/scale;
        const est=[a.paid/scale,a.prefix/scale,dr(.8),dr(.9),a.local/scale];
        const norm=a.count?a.paid*q**lengths[k]/(a.count*lengths[k]):null;
        return {count:a.count,est,norm};
      }));
    }
  }
  return output;
}
export function bandit(q,g,m,p=quality){
  return {direct:m,weighted:q*p/g,dr:m+q*(p-m)/g,bias:(1-q/g)*(m-p)};
}
export function fitGap(f,r0,r1,alpha){
  let lo=-40,hi=40;
  for(let i=0;i<65;i++){
    const d=(lo+hi)/2,p=1/(1+Math.exp(-d));
    if(f*(1-f)*(d-(r1-r0))+alpha*(p-f)>0)hi=d;
    else lo=d;
  }
  const d=(lo+hi)/2,a=r0-(d-(r1-r0))*f;
  return {d,a,b:a+d,p:1/(1+Math.exp(-d))};
}
export function expectile(f,t){
  return (t*f*3+(1-t)*(1-f)*1)/(t*f+(1-t)*(1-f));
}
export function drift(e,r,h){
  let bad=0,loss=0;
  const path=[0];
  for(let t=0;t<h;t++){
    bad=(1-bad)*e+bad*(1-r);loss+=bad;path.push(bad);
  }
  return {path,loss,bad};
}
export function preference(gap,base,beta){
  const z=gap/beta+Math.log(base/(1-base)),prob=1/(1+Math.exp(-z));
  return {vote:1/(1+Math.exp(-gap)),prob};
}
export function pickBest(n,f){
  const rare=1-(1-f)**n;
  return {rare,proxy:.8+rare*.2,actual:.8-.6*rare};
}
