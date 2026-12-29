import { series, pin, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { stroke } from '../press.js';
import { estimators, sizes, lengths, rates, sample } from '../ledger.js';
export default function(fig){
  let logs, cacheKey;
  exhibit(fig,341,(c,w,h,[n,j,seed],[k])=>{
    const {est,count,norm}=sample(seed,rates[k],sizes[n])[n][j];
    const key=n+'-'+k;
    if (cacheKey!==key) {
      cacheKey=key;
      logs=series(256,s=>sample(s,rates[k],sizes[n])[n]);
    }
    const points=logs.map(log=>log[j].est);
    const l=Math.min(0,...points.flat()),u=Math.max(1,...points.flat());
    const x=v=>15+(w-30)*(v-l)/(u-l);
    centred(c,'256 archives   ·   selected #'+seed,w/2,14);
    est.forEach((v,i)=>{
      const y=63+i*54, ink=['one','two','three','three','one'][i];
      centred(c,estimators[i]+'   '+num(v,4),w/2,y-22);
      stroke(c,[x(.9),y-12],[x(.9),y+12],'ink-strong',1.5);
      c.save();c.globalAlpha=.22;
      points.forEach((p,s)=>pin(c,x(p[i]),y+(s%9-4)*2,ink,1.8));
      c.restore();
      pin(c,x(v),y,'ink-strong',6);
      pin(c,x(v),y,ink,3.8);
    });
    centred(c,num(l,2)+'  ←  common scale  →  '+num(u,2),w/2,320);
    return estimators.map((title,i)=>title+' '+num(est[i],4)).join(', ')+'. Complete matches <b>'+count+'</b> of '+sizes[n]+'. '+(norm===null?'Self-normalisation has a zero denominator.':'Self-normalised estimate '+num(norm,4)+'.');
  },{action:(_, [,,seed])=>setRange(fig,2,(seed+1)%256),format:[v=>String(sizes[v]),v=>String(lengths[v]),String]});
}
