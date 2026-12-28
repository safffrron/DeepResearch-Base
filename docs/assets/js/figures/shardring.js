import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
export function state(t,n=4){
  let a=Array.from({length:n},(_,i)=>Array.from({length:n},(_,k)=>n*i+k+1)),highlight=[];
  for(let s=0;s<t;s++){
    const prev=a;
    a=prev.map((r,i)=>{
      const row=r.slice(),from=(i+n-1)%n;
      const j=(from-s+2*n)%n;
      row[j]=prev[from][j]+(s<n-1?r[j]:0);highlight[i]=j;
      return row;
    });
  }
  return {a,highlight};
}
export default function(fig){
  exhibit(fig,229,(c,w,h,[t])=>{
    const {a,highlight}=state(t),size=(w-54)/4;
    centred(c,t===0?'Initial rows':t<4?'Reduce-scatter':'All-gather',w/2,14);
    for(let i=0;i<4;i++){
      const y=46+i*44;
      centred(c,'Rank '+i,22,y+15,'ink-2',11);
      a[i].forEach((v,j)=>{
        const x=54+j*size,newest=highlight[i]===j;
        c.fillStyle=color(newest?'one':v===28+4*j?'three':'panel-2');c.fillRect(x,y,size-4,31);
        centred(c,String(v),x+(size-4)/2,y+16,newest||v===28+4*j?'paper':'ink-2');
      });
    }
    return 'Complete sums <b>28, 32, 36, 40</b>. Each rank has sent '+t+' chunks, each a quarter of the input size.';
  },{format:[String]});
}
