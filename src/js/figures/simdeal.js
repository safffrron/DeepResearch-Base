import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,tile} from '../explore.js';

import {randomFrom} from '../maze.js';
export const required=points=>Math.ceil(Math.log(40)/(2*(points/100)**2));
export function pair(i,u,replace){
  const j=Math.floor(u*(replace?3:2));
  return 3*i+j+(!replace&&j>=i?1:0);
}
export function simulate(seed,n){
  const rand=randomFrom('deal '+seed), grids=[Array(9).fill(0),Array(9).fill(0)];
  for(let k=0;k<n;k++){
    const i=Math.floor(3*rand()),u=rand();
    grids[0][pair(i,u,false)]++;grids[1][pair(i,u,true)]++;
  }
  return grids;
}
export default function(fig){
  let n=0,seed=1,points;
  exhibit(fig,264,(c,w,h,[],[P])=>{
    if(P!==points){points=P;n=0;seed++}
    const target=required(+P);
    label(c,n.toLocaleString('en-US')+' of '+target.toLocaleString('en-US')+' deals',w/2,15);
    const [left,right]=simulate(seed,n);
    const s=Math.min(43,(w-16)/6.5);
    [left,right].forEach((a,j)=>{
      const x=w*(j?.75:.25);
      label(c,j?'Put back':'Keep out',x,42,j?'four':'one');
      a.forEach((v,i)=>{
        const row=Math.floor(i/3),col=i%3,ink=row===col?'four':col<2&&row<2?'three':'one';
        const u=x+(col-1)*s,y=126+(row-1)*s;
        tile(c,u-s/2+1,y-s/2+1,s-2,s-2,ink,v?.26:.055);
        label(c,v?v+'':'ABC'[row]+'ABC'[col],u,y,v?'ink-strong':'ink-3',s<36?10:11);
      });
      const wins=a[0]+a[1]+a[3]+a[4];
      label(c,n?num(wins/n,4):j?'4 / 9':'1 / 3',x,211,j?'four':'three',14);
      label(c,(a[0]+a[4]+a[8])+' repeats',x,239);
    });
    fig.querySelectorAll('.button').forEach((b,i)=>b.disabled=i!==2&&n===target);
    return 'A and B are red. C is blue. '+(n?'Two reds in <b>'+(left[1]+left[3])+'</b> valid deals versus <b>'+(right[0]+right[1]+right[3]+right[4])+'</b> with replacement.':'The fractions are exact. Each cell will count one ordered pair.')+' Target ±'+P+' percentage points.';
  },{action:(i,a,[P])=>{if(i===2){n=0;seed++}else n=i?required(+P):Math.min(n+1,required(+P))}});
}
