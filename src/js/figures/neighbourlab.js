import { series, tile, ruleLine, curve, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { avg, power } from '../letters.js';
import { notices } from '../notice-results.js';
export function result(m,k,seed) {
  const rows=(seed===5?notices:[notices[seed]]).map(a=>a.find(b=>b.probes===m&&b.k===k));
  const rate=name=>avg(rows.map(r=>r[name]/512));
  return {scans:rate('scans'),ann:rate('neighbours')/k,gold:rate('current'),old:rate('old'),gain:rate('only'),loss:rate('miss')};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,274,(c,w,h,[u,seed],[k])=>{
    const r=result(2**u,+k,seed);
    const X = i => 29+(w-58)*i/5, Y = p => 181-128*p;
    const rows = series(6,i=>result(2**i,+k,seed));
    const step = Math.min(17,(w-8)/32);
    for(let i=0;i<32;i++) tile(c,w/2+(i-16)*step,9,step-1,13,i<2**u?'one':'panel-2');
    centred(c,num(r.scans,1)+' vectors + 32 centroid checks',w/2,39);
    for (const t of [0,.5,1]) ruleLine(c,[X(0),Y(t)],[X(5),Y(t)],'panel-2',1.6);
    ruleLine(c,[X(u),53],[X(u),193],'ink-3',1,true);
    for(const [i,name,ink,title] of [[0,'ann','one','Exact list'],[1,'gold','three','Current'],[2,'old','two','Archive']]){
      curve(c,rows.map((a,j)=>[X(j),Y(a[name])]),ink);
      pin(c,X(u),Y(r[name]),ink,4);
      centred(c,title,w*(i+.5)/3,233,ink);
      centred(c,pct(r[name]),w*(i+.5)/3,252,ink,14);
    }
    for(let i=0;i<6;i++) centred(c,String(2**i),X(i),207,i===u?'one':'ink-2');
    drag(c,[X(u),189],'ink-strong',x=>setRange(fig,0,5*(x-29)/(w-58)));
    return num(r.scans,1)+' vectors scanned per query, plus 32 centroid comparisons. Exact recall '+pct(r.ann)+', archive '+pct(r.old)+'. Current card found <b>'+num(100*r.gold,2)+'%</b>. Against exhaustive search at the same k, gained '+num(r.gain*100,2)+' percentage points and lost '+num(r.loss*100,2)+'.';
  },{format:[power,v=>v===5?'All':String(v)]});
}
