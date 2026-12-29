import { pin, ruleLine, pointTo, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { grid, power } from '../efficient.js';
export function transformed(j){
  const a=2**j,x=[64/a,1],w=[.125*a,1];
  const quant=v=>v.map(grid(4,true,0,Math.max(...v)).value);
  const u=quant(x),b=quant(w);
  return {x,w,u,b,total:u[0]*b[0]+u[1]*b[1]};
}
export default function(fig){
  exhibit(fig,287,(c,w,h,[j])=>{
    const {x,w:v,u,b,total}=transformed(j);
    for(const [i,name,arr,rounded,ink] of [[0,'Input',x,u,'one'],[1,'Weight',v,b,'two']]){
      const y=18+i*106, step=Math.max(...arr)/7;
      centred(c,name+'    ·    grid step '+num(step,4),w/2,y,ink);
      const X=t=>23+(w-46)*t/(7*step);
      for(const channel of [0,1]){
        const v=y+36+channel*37;
        ruleLine(c,[X(0),v],[X(7*step),v]);
        for(let t=0;t<=7;t++) pin(c,X(t*step),v,'ink-3',2.5);
        pin(c,X(rounded[channel]),v,ink,5);
        pointTo(c,[X(arr[channel]),v-19],[X(arr[channel]),v-4],'ink-strong');
        centred(c,' '+(channel+1),7,v);
      }
    }
    centred(c,'Channel products after rounding',w/2,237);
    centred(c,num(u[0]*b[0],3)+' + '+num(u[1]*b[1],3)+' = '+num(total,3),w/2,264,'ink-strong',15);
    return 'Before rounding, ('+x.map(t=>num(t,2)).join(', ')+') · ('+v.map(t=>num(t,3)).join(', ')+') = 9. After rounding <b>'+num(total,4)+'</b>.';
  },{action:(i,[j])=>setRange(fig,0,j+(i?-1:1)),format:[power]});
}
