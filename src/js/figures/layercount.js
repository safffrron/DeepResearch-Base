import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar} from '../press.js';
import {pow,power,decoder} from '../scaling.js';
export default function(fig){
  exhibit(fig,175,(c,w,h,[x,l,y])=>{
    const q=decoder(pow(x),l,pow(y)),a=q.dense+q.square;
    [q.dense,q.square,q.triangle].forEach((v,i)=>bar(c,w,35+i*51,['Linear','Square','Triangle'][i],v/a,num(v/1e9,3),['one','two','three'][i]));
    return '<b>'+q.total.toLocaleString('en-US')+'</b> parameters. Bars in billions of training FLOPs per token. Square total '+num(a/1e9,4)+', causal total '+num((q.dense+q.triangle)/1e9,4)+'.';
  },{format:[power,String,power]});
}
