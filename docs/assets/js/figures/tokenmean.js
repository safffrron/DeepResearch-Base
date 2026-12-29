import { label, tile, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { gradients } from '../scaling.js';
export default function(fig){
  exhibit(fig,277,(c,w,h,counts)=>{
    const g=gradients(...counts);
    const step=Math.min(17,(w-18)/16);
    counts.forEach((n,i)=>{
      const y=12+i*52, ink=i<2?'one':'two';
      label(c,'Rank '+Math.floor(i/2)+'    ·    '+n+' tokens, gradient −'+(i+1),w/2,y,ink);
      for(let j=0;j<16;j++) tile(c,w/2+(j-8)*step,y+14,step-1,18,j<n?ink:'panel-2');
    });
    for(const [i,title,value,ink] of [[0,'Micro',g.micro,'two'],[1,'Worker',g.rank,'one'],[2,'Token',g.correct,'three']]){
      label(c,title,w*(i+.5)/3,232,ink);
      label(c,num(value,4),w*(i+.5)/3,253,ink,14);
    }
    return 'Micro '+num(g.micro,4)+', worker '+num(g.rank,4)+'. Valid tokens <b>'+g.count+'</b>. Correct derivative '+num(g.correct,4)+'. Error from averaging worker means '+num(g.rank-g.correct,4)+'.';
  },{action:i=>(i?[1,1,3,5]:[4,4,4,4]).forEach((n,j)=>setRange(fig,j,n)),format:[String,String,String,String]});
}
