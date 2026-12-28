import {num,say} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct,spot,stroke} from '../press.js';
import {avg,power} from '../letters.js';
import {recall} from '../recall-reader.js';

export default function(fig) {
  exhibit(fig,254,(c,w,h,[k],[metric])=>{
    const n=2**k, i=Number(metric),x=v=>75+(w-96)*v;
    const data=recall.filter(([j])=>j===n),means=[];
    for(const v of [0,.5,1]) {
      stroke(c,[x(v),31],[x(v),221],'ink-3',1,true);
      centred(c,pct(v),x(v),239,'ink-3',10);
    }
    data.forEach((entry,j)=>{
      const vals=entry[2].map(v=>v[i]), m=avg(vals),mid=54+70*j;
      means.push(num(m*100,2)+'%');
      say(c,['Plain','Rotary','Rescaled'][j],1,mid,{ink:'ink-2'});
      stroke(c,[x(m),mid-26],[x(m),mid+26],'two',2);
      vals.forEach((v,t)=>spot(c,x(v),mid+(t-2)*10,'one',3.5));
    });
    centred(c,'Five training runs',w/2,11);
    return '<b>'+n+' boards.</b> Plain '+means[0]+', rotary '+means[1]+', rescaled '+means[2]+'. The last two use identical weights.';
  },{format:[power]});
}
