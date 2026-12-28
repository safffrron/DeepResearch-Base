import {num} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
export function shares(m,n,mode) {
  const win=mode==='sequence' ? .5 : m/(m+n);
  return {win,each:win/m,other:(1-win)/n};
}
export default function(fig) {
  exhibit(fig,207,(c,w,h,[m,n],[mode])=>{
    const {win,each,other}=shares(m,n,mode);
    centred(c,'Total absolute weight',w/2,13);
    bar(c,w,44,'Winner',win,pct(win));
    bar(c,w,78,'Loser',1-win,pct(1-win),'two');
    centred(c,'Per token, relative to the larger',w/2,117);
    const a=Math.max(each,other);
    bar(c,w,148,'Winner',each/a,num(each,4));
    bar(c,w,182,'Loser',other/a,num(other,4),'two');
    return 'A single winning token has <b>'+num(each/other,3)+'×</b> the absolute weight of a losing token. Actual gradients also depend on the model.';
  },{format:[String,String]});
}
