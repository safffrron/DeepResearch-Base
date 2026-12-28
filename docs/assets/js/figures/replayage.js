import {num,color} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
export function ages(t,b,k) {
  const count=Math.min(b,t);
  return {count,mean:(count-1)/2,target:t%k};
}
export default function(fig){
  exhibit(fig,191,(c,w,h,[t,b,k])=>{
    const a=ages(t,b,k),span=(w-20)/48;
    centred(c,'One stored transition per update',w/2,16);
    for(let j=1;j<=48;j++){
      const x=10+(j-1)*span;
      c.fillStyle=color(j>t?'panel-2':j>t-a.count?'one':'ink-3');
      c.fillRect(x,68,span*.8,32);
      if(j%k===0){
        c.fillStyle=color(j<=t?'two':'panel-2');c.fillRect(x,107,span*.8,18);
      }
    }
    centred(c,'Blue in memory, amber target copies',w/2,154,'ink-2',11);
    return 'At update <b>'+t+'</b>, mean age in memory '+num(a.mean,1)+'. Target parameters are <b>'+a.target+'</b> updates old.';
  },{format:[String,String,String]});
}
