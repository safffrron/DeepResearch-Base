import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {percent} from '../letters.js';
export default function(fig){
  exhibit(fig,129,(c,w,h,[p,i,r,a])=>{
    centred(c,'Joules per output token',w/2,15);
    bar(c,w,52,'Total',1,num(p/r,4),'one');
    bar(c,w,91,'Extra',Math.max(0,1-i/p),p<i?'—':num((p-i)/r,4),'two');
    if(p<i)return 'Idle power exceeds loaded power. Recheck the baseline and the measurement interval.';
    return '<b>'+num(p/r,4)+' J/token.</b> '+(a<90?'Below the quality threshold. Exclude this run.':'Meets the stated quality threshold.')+' A 100-token response costs '+num(100*p/r)+' J at this rate.';
  },{format:[String,String,String,percent]});
}
