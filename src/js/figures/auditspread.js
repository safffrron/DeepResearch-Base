import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,pct} from '../press.js';
import {estimators,sizes,lengths,rates,exact} from '../ledger.js';
import {trials} from '../log-results.js';
export default function(fig){
  exhibit(fig,262,(c,w,h,[n,j],[k])=>{
    const row=trials[+k][n][j],theory=exact(lengths[j],sizes[n],rates[k]);
    const x=u=>10+(w-20)*(Math.log10(u)+3)/4;
    row.rms.forEach((v,i)=>{
      const y=33+i*45;
      centred(c,estimators[i]+'   '+num(v,4)+'  /  '+num(theory.errors[i],4),w/2,y-17,'ink-2',11);
      c.fillStyle=color(['one','two','three','three','one'][i]);c.fillRect(10,y,x(v)-10,9);
      stroke(c,[x(theory.errors[i]),y-4],[x(theory.errors[i]),y+13],'ink',2);
    });
    [.001,.01,.1,1,10].forEach(v=>centred(c,String(v),Math.max(16,x(v)),h-17,'ink-3',10));
    return '<b>'+row.empty+'</b> zero-match logs of 4,096 ('+pct(row.empty/4096)+'). Exact chance '+(theory.empty>0&&theory.empty<.0005?'below 0.05%':pct(theory.empty))+'. Each pair is measured / exact.';
  },{format:[v=>String(sizes[v]),v=>String(lengths[v])]});
}
