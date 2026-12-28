import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,scaled} from '../press.js';
import {percent} from '../letters.js';
export function leak(e,g){
  const safe=1/(1-g),actual=1/(1-g*(1-e));
  return {safe,actual,gap:safe-actual,bound:g*e/(1-g)**2};
}
export default function(fig){
  exhibit(fig,133,(c,w,h,[t,k])=>{
    const {safe,actual,gap,bound}=leak(t/100,k/100);
    centred(c,'Value while still running',w/2,14);
    bar(c,w,54,'Perfect',1,num(safe));
    bar(c,w,98,'Breaks',actual/safe,num(actual),'two');
    return 'Exact error <b>'+num(gap,3)+'</b>. Uniform error bound '+num(bound,3)+'. Scale of the full return '+num(safe,2)+'.';
  },{format:[percent,scaled]});
}
