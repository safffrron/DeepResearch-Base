import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke} from '../press.js';
import {estimators,sizes,lengths,rates,sample} from '../ledger.js';
export default function(fig){
  exhibit(fig,260,(c,w,h,[n,j,seed],[k])=>{
    const {est,count,norm}=sample(seed,rates[k],sizes[n])[n][j];
    const l=Math.min(0,...est),u=Math.max(...est,1),x=v=>10+(w-20)*(v-l)/(u-l);
    est.forEach((v,i)=>{
      const y=35+i*48;
      centred(c,estimators[i]+'   '+num(v,4),w/2,y-18);
      c.fillStyle=color(['one','two','three','three','one'][i]);c.fillRect(x(0),y,x(v)-x(0),10);
      stroke(c,[x(.9),y-5],[x(.9),y+14],'ink',1,true);
    });
    return 'Complete matches <b>'+count+'</b> of '+sizes[n]+'. '+(norm===null?'Self-normalisation has a zero denominator.':'Self-normalised estimate '+num(norm,4)+'.');
  },{format:[v=>String(sizes[v]),v=>String(lengths[v]),String]});
}
