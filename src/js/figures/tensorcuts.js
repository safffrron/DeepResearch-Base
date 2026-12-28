import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke} from '../press.js';
import {power,pow} from '../scaling.js';
export default function(fig){
  exhibit(fig,215,(c,w,h,[t],[mode])=>{
    const n=pow(t),r=mode==='row',s=(w-20)/n;
    centred(c,'Local hidden slices',w/2,15);
    const x=i=>10+s*(i+.5);
    for(let i=0;i<n;i++){
      for(let j=0;j<n;j++)if(!r||i===j)stroke(c,[x(i),63],[x(j),124],r?'one':'ink-3',r?2:.65);
    }
    for(let i=0;i<n;i++){
      c.fillStyle=color('one');c.fillRect(x(i)-s*.43,38,s*.86,25);
      c.fillStyle=color('two');c.fillRect(x(i)-s*.43,124,s*.86,25);
      centred(c,String(i),x(i),50,'paper');centred(c,String(i),x(i),136,'paper');
    }
    centred(c,r?'Partial sums → reduce':'Output slices → concatenate',w/2,180);
    return r?'Each rank consumes <b>1/'+n+'</b> of the hidden features and produces a partial full-width output.':'Each rank needs <b>all</b> hidden features and produces 1/'+n+' of the output.';
  },{format:[power]});
}
