import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct,bar} from '../press.js';
import {avg,power} from '../letters.js';
import {notices} from '../notice-results.js';
export function result(m,k,seed) {
  const rows=(seed===5?notices:[notices[seed]]).map(a=>a.find(b=>b.probes===m&&b.k===k));
  const rate=name=>avg(rows.map(r=>r[name]/512));
  return {scans:rate('scans'),ann:rate('neighbours')/k,gold:rate('current'),old:rate('old'),gain:rate('only'),loss:rate('miss')};
}
export default function(fig) {
  exhibit(fig,258,(c,w,h,[u,seed],[k])=>{
    const r=result(2**u,+k,seed);
    centred(c,'Data vectors examined',w/2,13);
    bar(c,w,42,'Scanned',r.scans/1024,num(r.scans,1),'ink-3');
    centred(c,'Which cards survived?',w/2,83);
    bar(c,w,114,'Exact list',r.ann,pct(r.ann));
    bar(c,w,151,'Current',r.gold,pct(r.gold),'three');
    bar(c,w,188,'Archive',r.old,pct(r.old),'two');
    centred(c,'Plus 32 centroid comparisons per query',w/2,231,'ink-3',11);
    return 'Current card found <b>'+num(100*r.gold,2)+'%</b>. Against exhaustive search at the same k, gained '+num(r.gain*100,2)+' percentage points and lost '+num(r.loss*100,2)+'.';
  },{format:[power,v=>v===5?'All':String(v)]});
}
