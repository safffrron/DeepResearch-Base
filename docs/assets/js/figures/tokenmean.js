import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar} from '../press.js';
import {gradients} from '../scaling.js';
export default function(fig){
  exhibit(fig,169,(c,w,h,counts)=>{
    const g=gradients(...counts);
    [g.micro,g.rank,g.correct].forEach((v,i)=>bar(c,w,29+49*i,['Micro','Worker','Token'][i],-v/4,num(v,4),['two','one','three'][i]));
    return 'Valid tokens <b>'+g.count+'</b>. Correct derivative '+num(g.correct,4)+'. Error from averaging worker means '+num(g.rank-g.correct,4)+'.';
  },{format:[String,String,String,String]});
}
