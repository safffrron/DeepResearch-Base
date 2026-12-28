import { num } from '../kit.js';
import { exhibit,centred } from '../waymarks.js';
import { path,scaled,spot,stroke } from '../press.js';
import { advance,end } from '../diffusion.js';

export function lesson(x,k) {
  const d=end/k,t=end*.75,s=t-d;
  const middle=advance(x,t,t-d/2,'ddim');
  const two=advance(middle,t-d/2,s,'ddim');
  const target=(Math.cos(d)*x-two)/Math.sin(d);
  return {middle,two,target,one:advance(x,t,s,'ddim')};
}
export default function(fig) {
  exhibit(fig,229,(c,w,h,[seed,k])=>{
    const z=seed/100,{middle,two,one,target}=lesson(z,2**k),x=i=>26+i*(w-52)/2;
    const y=t=>106-30*t;
    const start=[x(0),y(z)];
    stroke(c,[x(0),y(0)],[x(2),y(0)],'ink-3',1,true);
    path(c,[start,[x(1),y(middle)],[x(2),y(two)]],'one');
    path(c,[start,[x(2),y(one)]],'two');
    stroke(c,start,[x(2),y(two)],'three',2,true);
    for(const [i,v,ink] of [[0,z,'ink-strong'],[1,middle,'one'],[2,one,'two'],[2,two,'one']])spot(c,x(i),y(v),ink,4);
    centred(c,'Start',x(0),210);centred(c,'Halfway',x(1),210);centred(c,'End',x(2),210);
    return 'Teacher reaches <b>'+num(two,4)+'</b>. One ordinary step reaches '+num(one,4)+'. Predict velocity <b>'+num(target,4)+'</b> to land with the teacher.';
  },{format:[scaled,k=>num(90/2**k,3)+'°']});
}
