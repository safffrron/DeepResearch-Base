import {exhibit,centred} from '../waymarks.js';
import {color,num} from '../kit.js';
import {states,rewards,targets} from '../returns.js';
import {avg} from '../letters.js';
import {scaled} from '../press.js';
export default function(fig){
  exhibit(fig,186,(c,w,h,[k],[s,mode])=>{
    const vals=[];
    centred(c,'Visits in one episode',w/2,12);
    rewards.forEach((r,i)=>{
      const x=w*(i+.5)/5,v=targets(i,undefined,k/100).at(-1);
      const keep=states[i]===+s&&(mode==='all'||!vals.length);
      if(keep)vals.push(v);
      c.fillStyle=color(keep?'one':'panel-2');c.fillRect(x-w*.085,34,w*.17,29);
      centred(c,states[i]?'W':'R',x,48,keep?'paper':'ink-2');
      centred(c,num(r,0),x,83);
      centred(c,num(v,2),x,115,keep?'one':'ink-2',11);
    });
    centred(c,'State, immediate reward, return',w/2,154,'ink-2',11);
    return 'Included <b>'+vals.length+'</b> visits. Mean of the highlighted returns <b>'+num(avg(vals),4)+'</b>.';
  },{format:[scaled]});
}
