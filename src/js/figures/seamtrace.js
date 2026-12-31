import {exhibit} from '../waymarks.js';
import {label,curve,pin,handle,setRange,tile,tag,ruleLine} from '../explore.js';

export const items=[[6,30],[10,45],[7,29],[12,47],[5,18],[9,30],[14,42]];
function row(lo,hi,C){
  const best=Array(C+1).fill(0);
  for(let i=lo;i<hi;i++){
    const [w,v]=items[i];
    for(let c=C;c>=w;c--)best[c]=Math.max(best[c],v+best[c-w]);
  }
  return best;
}
export function cut(lo,hi,C){
  const m=(lo+hi)>>1,left=row(lo,m,C),right=row(m,hi,C);
  const total=left.map((v,j)=>v+right[C-j]),maximum=Math.max(...total);
  return {m,left,right,total,maximum,split:total.indexOf(maximum)};
}
export function recover(lo,hi,C){
  if(C===0)return [];
  if(lo+1===hi)return items[lo][0]<=C?[lo]:[];
  const {m,split}=cut(lo,hi,C);
  return [...recover(lo,m,split),...recover(m,hi,C-split)];
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,357,(c,w,h,[C,share])=>{
    const {m,left,right,total,maximum,split}=cut(0,7,C);
    const k=Math.round(share*C/100),a=recover(0,m,k),b=recover(m,7,C-k);
    const x=j=>20+(w-40)*j/C,y=v=>139-95*v/maximum;
    label(c,'Best value for each division',w/2,15);
    ruleLine(c,[20,139],[w-20,139]);
    ruleLine(c,[20,y(maximum)],[w-20,y(maximum)],'ink-3',1,true);
    for(const [v,ink] of [[left,'one'],[right.slice().reverse(),'two'],[total,'ink-strong']]){
      curve(c,v.map((t,j)=>[x(j),y(t)]),ink,1.6);
      pin(c,x(k),y(v[k]),ink,3.6);
    }
    drag(c,[x(k),y(total[k])],'three',u=>setRange(fig,1,(u-20)*100/(w-40)));
    label(c,'Left '+k+'   +   right '+(C-k)+'    =    '+C,w/2,163);
    const z=20+(w-40)*k/C;
    ruleLine(c,[z,183],[z,230],'ink-strong',1.4,true);
    for(const [r,start,ink] of [[a,20,'one'],[b,z,'two']]){
      let u=start;
      for(const i of r){
        const p=items[i][0]*(w-40)/C;
        tile(c,u+1,189,p-2,34,ink,.22);
        label(c,'ABCDEFG'[i],u+p/2,206,ink);
        u+=p;
      }
    }
    const d=Math.min(50,(w-10)/7);
    items.forEach(([wt,v],i)=>{
      const u=w/2+d*(i-3),ink=a.includes(i)?'one':b.includes(i)?'two':'ink-3';
      tag(c,'ABCDEFG'[i],u,255,d-4,ink);
      label(c,wt,u,285,ink);label(c,v,u,305,ink);
    });
    label(c,'Item   /   weight   /   value',w/2,334);
    return 'Rows give '+left[k]+' + '+right[C-k]+' = <b>'+total[k]+'</b>. '+(maximum===total[k]?'Optimal split.':'Best total '+maximum+'. Gap '+(maximum-total[k])+'.')+' First optimal left allowance '+split+'.';
  },{format:[String,v=>v+'%'],action:(i,[C])=>setRange(fig,1,i?50:100*cut(0,7,C).split/C)});
}
