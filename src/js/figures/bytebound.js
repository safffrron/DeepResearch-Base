import { series, ruleLine, curve, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { power, roof } from '../efficient.js';
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,315,(c,w,h,[a,b,bw,peak])=>{
    const r=roof(2**a,2**b,bw,peak);
    const rows=series(8,i=>roof(2**i,2**b,bw,peak));
    const high=Math.max(...rows.map(x=>x.ms)), low=Math.min(rows[0].memory,rows[0].compute);
    const X=i=>20+(w-40)*i/7, Y=t=>193-138*Math.log(t/low)/Math.log(high/low);
    centred(c,'Decode step time   ·   log scale',w/2,15);
    ruleLine(c,[X(a),40],[X(a),199],'ink-3',1,true);
    for(const [key,ink] of [['ms','ink-3'],['memory','one'],['compute','two']]){
      curve(c,rows.map((r,i)=>[X(i),Y(r[key])]),ink,key==='ms'?6:2);
      pin(c,X(a),Y(r[key]),ink,4);
    }
    rows.forEach((_,i)=>centred(c,power(i),X(i),222));
    drag(c,[X(a),202],'ink-strong',x=>setRange(fig,0,7*(x-20)/(w-40)));
    centred(c,'Batch size',w/2,243);
    centred(c,'Read  '+num(r.memory,3),w*.25,268,'one');
    centred(c,'Math  '+num(r.compute,3),w*.75,268,'two');
    centred(c,(r.compute>r.memory?'Compute':'Memory')+' floor   '+num(r.ms,3)+' ms',w/2,293,'ink-strong',14);
    return 'Read '+num(r.memory,3)+' ms, compute '+num(r.compute,3)+' ms. Weights 3.50 GB, cache <b>'+num(r.kv/1e9)+' GB</b>. '+num(r.flops/1e9,2)+' GFLOP. Ideal ceiling ≈ '+num(2**a*1000/r.ms,0)+' output tokens/s.';
  },{format:[power,power,String,String]});
}
