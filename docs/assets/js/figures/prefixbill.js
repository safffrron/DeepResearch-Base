import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {path} from '../press.js';
import {percent} from '../letters.js';
export function ticket(p,q){
  const z=p/q,k=(1-p)/(1-q),r=[z,z*z,z*z*k,z*z*k*z];
  return {r,full:3*r[3],prefix:r[0]+r[1]+r[3]};
}
export default function(fig){
  exhibit(fig,175,(c,w,h,[a,b])=>{
    const {r,full,prefix}=ticket(a/100,b/100),scale=72/Math.max(...r,1);
    r.forEach((v,i)=>{
      const x=w*(i+.5)/4;
      c.fillStyle=color(i===2?'two':'one');c.fillRect(x-w*.07,108-v*scale,w*.14,v*scale);
      centred(c,num(v,2),x,93-v*scale,'ink-2',11);
      centred(c,i===2?'S':'F',x,128);
      centred(c,i===2?'Fail':'Pass',x,150,'ink-3',11);
    });
    return 'Full path <b>'+num(full,3)+'</b>. Prefix estimate <b>'+num(prefix,3)+'</b>. Both estimate a total over four labels.';
  },{format:[percent,percent]});
}
