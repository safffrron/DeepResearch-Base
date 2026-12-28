import {color,num} from '../kit.js';
import {randomFrom} from '../maze.js';
import {exhibit,centred,seq,sign} from '../waymarks.js';
import {pct,bar,stroke} from '../press.js';
import {softmax,sum,sigmoid,power} from '../letters.js';
import {reader} from '../recall-reader.js';

export function prediction(key,q,tokens,run=0) {
  const n=tokens.length, [query,keys,values]=reader[key==='plain'?'plain':'rotary'][run];
  const scale=key==='plain'?0:key==='rotary'?1:16/n;
  const scores=tokens.map((item,i)=>{
    let dot=0;
    for(let j=0;j<8;j++){
      const a=(i-n)*scale*10000**(-j/8),x=keys[item][2*j],y=keys[item][2*j+1];
      dot+=query[q][2*j]*(x*Math.cos(a)-y*Math.sin(a))+query[q][2*j+1]*(x*Math.sin(a)+y*Math.cos(a));
    }
    return dot/4;
  });
  const weights=softmax(scores);
  const logit=sum(weights.map((w,i)=>w*values[tokens[i]][0]));
  return {weights,logit,p:sigmoid(logit)};
}
export function batch(n,pos,seed,flip) {
  const rand=randomFrom('queue-'+seed);
  const tokens=seq(n,()=>rand()<.5?4:5);
  const i=Math.round(pos*(n-1)/255),j=i===n-2?n-3:n-2;
  tokens[i]=flip?0:1;tokens[j]=2;
  return {i,j,tokens};
}
export default function(fig) {
  let seed=14,flip=false;
  exhibit(fig,274,(c,w,h,[k,pos,run],[method])=>{
    const n=2**k,{tokens,i,j}=batch(n,pos,seed,flip);
    const a=prediction(method,0,tokens,run);
    const data=tokens.slice();data[i]^=1;
    const b=prediction(method,0,data,run);
    const x=l=>10+(w-20)*(l+.5)/n;
    centred(c,'Where does blue point?',w/2,13);
    const r=Math.min(19,w/14);
    const centre=u=>Math.min(w-r-2,Math.max(r+2,x(u)));
    for(const [index,ink,dir,dy] of [[i,1,flip?-1:1,42],[j,-1,-1,74]]){
      sign(c,[dir,ink],centre(index),dy,r);
      stroke(c,[centre(index),dy+.72*r],[x(index),105],ink>0?'one':'two',1.2,true);
    }
    const high=Math.max(...a.weights);
    a.weights.forEach((v,l)=>{
      const span=Math.max(.75,.8*(w-20)/n);
      c.fillStyle=color(l===i?'one':l===j?'two':'ink-3');
      c.fillRect(x(l)-span/2,172-65*v/high,span,65*v/high);
    });
    stroke(c,[9,173],[w-9,173],'ink-3');
    bar(c,w,207,'On blue',a.weights[i],pct(a.weights[i]));
    bar(c,w,242,'P(right)',a.p,pct(a.p),'two');
    const ok=(a.p>.5)===(!flip)&&(b.p>.5)===flip;
    return 'Board <b>'+(i+1)+' of '+n+'</b>. Answer <b>'+(a.p>.5?'right':'left')+'</b>. Reversing only blue changes P(right) to '+num(100*b.p,2)+'%. '+(ok?'Both answers correct.':'The pair fails.');
  },{format:[power,p=>num(100*p/255,1)+'%',String],action:i=>{if(i===0)flip=!flip;else seed++;}});
}
