import { tile, tag, pointTo } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { pow, MiB } from '../scaling.js';
export default function(fig){
  let fused=false;
  exhibit(fig,268,(c,w,h,[v,k,b])=>{
    const a=4*pow(v)/MiB;
    const d=(w-16)/(2*k), n=fused?2:2*k;
    centred(c,'Device memory',w/2,17,'one');
    tile(c,8,32,w-16,17,'one',.15);
    tile(c,8,147,w-16,49,'two',.10);
    for(let i=0;i<k;i++){
      const x=8+(i*2+1)*d;
      tag(c,String(i+1),x,171,Math.min(d*1.5,39),'two');
      if(fused&&i<k-1) pointTo(c,[x+d*.61,171],[x+d*1.39,171],'two');
      if(!fused||i===0) pointTo(c,[x-d*.51,49],[x-d*.51,147],'one');
      if(!fused||i===k-1) pointTo(c,[x+d*.51,147],[x+d*.51,49],'two');
    }
    centred(c,fused?'One fused kernel':'Separate kernels',w/2,220);
    centred(c,n+' transfers   ·   '+num(a*n/2,3)+' MiB',w/2,246,'ink-strong',14);
    return 'Traffic '+num(a*k,3)+' vs '+num(a,3)+' MiB. Transfer floor <b>'+num(a*k*MiB/(b*1000),3)+' µs</b> versus '+num(a*MiB/(b*1000),3)+' µs. Ideal traffic ratio '+k+'×.';
  },{action:i=>{fused=i===0;},format:[v=>'2^'+v,String,String]});
}
