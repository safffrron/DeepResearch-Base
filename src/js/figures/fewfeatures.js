import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled,bar} from '../press.js';
import {sum} from '../letters.js';
export const target=[1,.65,.32,.09];
export function sparse(cost,mode) {
  const v=target.map(x=>mode==='l1'?Math.max(0,x-cost):(x*x>2*cost?x:0));
  const count=v.filter(x=>x>0).length;
  const error=.5*sum(v.map((x,i)=>(x-target[i])**2));
  return {v,count,error,total:error+cost*(mode==='l1'?sum(v):count)};
}
export default function(fig) {
  exhibit(fig,246,(c,w,h,[k],[mode])=>{
    const {v,count,error,total}=sparse(k/100,mode);
    centred(c,'Original and recovered coordinates',w/2,14);
    v.forEach((x,i)=>{
      bar(c,w,41+i*54,'Axis '+(i+1),target[i],num(target[i]),'ink-3');
      bar(c,w,62+i*54,'',x,num(x));
    });
    return '<b>'+count+'</b> active coordinates. Half squared error <b>'+num(error,4)+'</b>. Penalised objective <b>'+num(total,4)+'</b>.';
  },{format:[scaled]});
}
