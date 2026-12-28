import {exhibit,centred} from '../waymarks.js';
import {num} from '../kit.js';
import {bar} from '../press.js';
import {percent} from '../letters.js';
export function winner(n,u,share) {
  const single=u*(1-2**(1-n));
  return {single,double:share*single};
}
export default function(fig){
  exhibit(fig,162,(c,w,h,[n,u,k])=>{
    const {single,double}=winner(n,u,k/100);
    centred(c,'True values all zero',w/2,16);
    bar(c,w,54,'One table',single/u,num(single,3),'two');
    bar(c,w,91,'Two tables',double/u,num(double,3));
    centred(c,'Expected selected estimate',w/2,132);
    return 'Selecting the maximum adds <b>'+num(single,3)+'</b> on average. Separate evaluation leaves <b>'+num(double,3)+'</b> in this mixture.';
  },{format:[String,String,percent]});
}
