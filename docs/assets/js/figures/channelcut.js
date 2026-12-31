import {exhibit} from '../waymarks.js';
import {label,series,tag,ruleLine,pin,setRange} from '../explore.js';

export function prune(j,mode){
  const keep=series(4,i=>i).filter(i=>i!==j),h=[1,2,3,4];
  const a=keep.reduce((s,i)=>s+h[i]*(i+1),0),b=keep.reduce((s,i)=>s+h[i]*(i%2?-1:1),0);
  return {keep,a,b,hidden:mode==='mask'?4:3};
}
export default function(fig){
  exhibit(fig,292,(c,w,h,[j],[style])=>{
    const {keep,a,b,hidden}=prune(j,style),m=w/2;
    const X=(i,n)=>w*(i+1)/(n+1);
    label(c,'Three inputs',m,16);
    const active=style==='mask'?[0,1,2,3]:keep;
    for(const [p,i] of active.entries()){
      const x=X(p,hidden),ink=i===j?'four':'one';
      for(let k=0;k<3;k++){
        ruleLine(c,[X(k,3),48],[x,126],ink,1,i===j);
        ruleLine(c,[x,126],[X(k,3),202],k===2?'two':ink,1.4,i===j);
      }
    }
    for(let i=0;i<3;i++){
      pin(c,X(i,3),48,'ink-strong',6);pin(c,X(i,3),202,i===2?'two':'one',6);
    }
    active.forEach((i,p)=>tag(c,i===j?'0':'H'+i,X(p,hidden),126,40,i===j?'four':'one',27));
    label(c,'Head A',w*.375,234,'one');label(c,'Head B',w*.75,234,'two');
    label(c,'Example outputs   '+a+'    and    '+b,m,271);
    return 'Producer '+hidden+' × 3. Consumers 2 × '+hidden+' and 1 × '+hidden+'. <b>'+6*hidden+' weight multiplies</b> per input for the three dense maps. The displayed outputs are one coordinate per consumer.';
  },{format:[String],action:(i,[v])=>setRange(fig,0,(v+1)%4)});
}
