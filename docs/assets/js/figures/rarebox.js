import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,tag,ruleLine,pin,tile} from '../explore.js';

import {randomFrom} from '../maze.js';
export function wait(m,d){
  const p=(1-1/d)/m;let f=d,g=0;
  for(let i=1;i<=m;i++){g+=1/(i*p);f=(1+i*p*f+g/d)/(i*p+1/d)}
  return f;
}
export function album(m,d,seed){
  // Skip repeats by sampling geometric inter-discovery times.
  const r=randomFrom('collect '+seed);
  let t=0,star=0;const list=series(m,i=>i),seen=[];
  while(!star||list.length){
    const chance=(star?0:1/d)+list.length*(1-1/d)/m;
    t+=chance>=1?1:1+Math.floor(Math.log1p(-r())/Math.log1p(-chance));
    if(!star&&(!list.length||r()*chance<1/d))star=t;
    else seen[list.splice(Math.floor(r()*list.length),1)[0]]=t;
  }
  return {star,seen,order:[...seen,star].sort((a,b)=>a-b)};
}
export default function(fig){
  let k=1,seed=3;
  exhibit(fig,307,(c,w,h,[],[M,D])=>{
    const m=+M,d=+D,{star,seen,order}=album(m,d,seed);
    const now=order[Math.min(k,m)],last=order[m],common=Math.max(...seen),s=Math.min(20,(w-84)/7);
    label(c,'Box '+now+'    ·    '+Math.min(k+1,m+1)+' discoveries',w/2,16);
    const cols=Math.ceil(Math.sqrt(m)),x=w/2-34;
    seen.forEach((t,i)=>{
      const u=x+(i%cols-cols/2)*s,v=106+(Math.floor(i/cols)-Math.ceil(m/cols)/2)*s;
      tile(c,u,v,s-2,s-2,t<=now?'one':'ink-3',t===now?1:t<=now?.6:.12);
    });
    tag(c,now>=star?'★':'☆',w/2+73,104,47,now>=star?'two':'ink-3',47);
    const X=t=>16+(w-32)*t/last;
    ruleLine(c,[16,218],[w-16,218]);
    [star,common].forEach((v,i)=>{
      const ink=i?'one':'two';
      ruleLine(c,[X(v),218],[X(v),i?233:203],ink,2);
      pin(c,X(v),i?233:203,ink,4);
      label(c,(i?'All commons   ':'Star   ')+v,w/2,i?254:189,ink);
    });
    pin(c,X(now),218,'ink-strong',5);
    label(c,'Extra boxes after star   '+(last-star),w/2,288);
    return 'Mean full wait <b>'+num(wait(m,d),3)+'</b> boxes. The star accounts for '+d+', leaving '+num(wait(m,d)-d,4)+' on average.';
  },{action:(i,a,[M])=>{if(!i)k=k>=+M?0:k+1;else if(i===1)k=+M;else{seed++;k=0}}});
}
