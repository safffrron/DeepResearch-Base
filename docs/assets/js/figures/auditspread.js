import { curve, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { stroke, pct } from '../press.js';
import { estimators, sizes, lengths, rates, exact } from '../ledger.js';
import { trials } from '../log-results.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,347,(c,w,h,[n,j],[k])=>{
    const row=trials[+k][n][j],theory=exact(lengths[j],sizes[n],rates[k]);
    const X=i=>33+(w-52)*i/6, Y=v=>182-35*(Math.log10(v)+3);
    const inks=['one','two','three','four','ink-3'];
    for(const v of [.001,.01,.1,1,10]){
      stroke(c,[X(0),Y(v)],[X(6),Y(v)],'panel-2',1.5);
      centred(c,String(v),15,Y(v),'ink-2',10);
    }
    centred(c,'RMS error over 4,096 logs',w/2,14);
    lengths.forEach((l,i)=>centred(c,String(l),X(i),212));
    row.rms.forEach((v,i)=>{
      curve(c,lengths.map((l,b)=>[X(b),Y(exact(l,sizes[n],rates[k]).errors[i])]),inks[i],1.7);
      trials[+k][n].forEach((t,b)=>pin(c,X(b),Y(t.rms[i]),inks[i],b===j?4:2.4));
      const y=242+i*21;
      centred(c,estimators[i],w*.21,y,inks[i]);
      centred(c,num(v,4)+'  /  '+num(theory.errors[i],4),w*.68,y,inks[i]);
    });
    stroke(c,[X(j),33],[X(j),191],'ink-3',1,true);
    drag(c,[X(j),193],'ink-strong',u=>setRange(fig,1,6*(u-33)/(w-52)));
    return '<b>'+row.empty+'</b> zero-match logs of 4,096 ('+pct(row.empty/4096)+'). Exact chance '+(theory.empty>0&&theory.empty<.0005?'below 0.05%':pct(theory.empty))+'. Each pair is measured / exact.';
  },{format:[v=>String(sizes[v]),v=>String(lengths[v])]});
}
