import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled,stroke,spot} from '../press.js';
export const updates=(w,a)=>[w+a*.8*w,w-a*.64*w];
export default function(fig){
  exhibit(fig,197,(c,w,h,[t,k])=>{
    const m=t/100,a=k/100,vals=[m,...updates(m,a)],x=v=>14+(w-28)*(v+4)/8;
    stroke(c,[x(0),37],[x(0),184]);
    vals.forEach((v,i)=>{
      const y=43+61*i;
      centred(c,['Start','Semi-gradient','Full gradient'][i]+'  '+num(v,3),w/2,y-22);
      stroke(c,[x(-4),y],[x(4),y]);spot(c,x(v),y,['ink-3','two','one'][i],5);
    });
    return 'At the old weight the TD error is <b>'+num(.8*m)+'</b>. Zero is the exact solution for this deterministic zero-reward transition with these features.';
  },{format:[scaled,scaled]});
}
