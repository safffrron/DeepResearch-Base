import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {percent} from '../letters.js';
export function audit(p,q){
  const w=[p/q,(1-p)/(1-q),p/q,(1-p)/(1-q)];
  const v=w[0]+w[1]+w[2],total=w.reduce((a,b)=>a+b);
  return {w,total,ordinary:v/4,norm:v/total};
}
export default function(fig){
  exhibit(fig,188,(c,w,h,[a,b])=>{
    const x=audit(a/100,b/100);
    const line=(i,row)=>row.forEach((t,j)=>centred(c,t,w*[.15,.5,.82][j],19+i*34,i?'ink-2':'ink-3',12));
    line(0,['Action','Passed','Weight']);
    x.w.forEach((v,i)=>line(i+1,[i%2?'Standard':'Fine',i<3?'Yes':'No',num(v,3)]));
    return 'Weight sum '+num(x.total,3)+'. Ordinary estimate <b>'+num(x.ordinary,3)+'</b>, normalised '+num(x.norm,3)+'.';
  },{format:[percent,percent]});
}
