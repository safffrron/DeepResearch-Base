import { tile, ruleLine, pin } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { ring, pow, power, MiB } from '../scaling.js';
export default function(fig){
  let previous,round=0;
  exhibit(fig,303,(c,w,h,[j,k,b,u])=>{
    const r=ring(pow(j),pow(k)*MiB,b,u);
    const n=pow(j), count=r.rounds;
    if(previous!==j){previous=j;round=0;}
    const x=w/2, y=122, radius=Math.min(94,w*.4), current=round%n, gather=round>n-1;
    const at=i=>[x+radius*Math.sin(i*2*Math.PI/n),y-radius*Math.cos(i*2*Math.PI/n)];
    for(let i=0;i<n;i++){
      const active=i===current, ink=active?'two':(gather?i<current||i===n-1:i<round)?'three':'ink-3';
      const [u,v]=at(i);
      if(n>1) ruleLine(c,[u,v],at(i+1),'ink-3',1);
      pin(c,u,v,ink,n<=16?12:Math.max(1,Math.min(6,230/n)));
      if(n<=16) centred(c,String(i),u,v,'paper',11);
    }
    if(n>16) pin(c,...at(current),'two',5);
    // The two-rank ring has a vertical edge through its centre.
    tile(c,x-69,y-38,138,76,'panel');
    centred(c,n===1?'Local only':round===0?'Start':gather?'All-gather':'Reduce-scatter',x,y-20,'ink-strong',14);
    centred(c,'Round '+round+' / '+count,x,y+2);
    centred(c,'Rank '+current,x,y+24,'two');
    const work=gather?(round-(n-1)+1)+' ranks hold the sum':Math.min(round+1,n)+' of '+n+' inputs combined';
    centred(c,work,x,253);
    centred(c,'Startup '+num(r.latency,3)+'  +  wire '+num(r.wire,3)+' ms',x,279,'ink-2',w<280?11:12);
    const buttons=fig.querySelectorAll('.button');
    buttons[0].disabled=round>=count;buttons[1].disabled=!count;
    return 'Round '+round+', rank '+current+'. '+work+'. Total '+r.rounds+' rounds. Sent <b>'+num(r.send/MiB)+' MiB</b> per rank. Estimated time '+num(r.ms,4)+' ms.';
  },{action:(i,[j])=>{
    const half=pow(j)-1;
    round=i===2?0:i===1?(round<half?half:2*half):Math.min(round+1,2*half);
  },format:[power,power,String,String]});
}
