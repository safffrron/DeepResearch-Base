import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
import {grid,power} from '../efficient.js';
export function transformed(j){
  const a=2**j,x=[64/a,1],w=[.125*a,1];
  const quant=v=>v.map(grid(4,true,0,Math.max(...v)).value);
  const u=quant(x),b=quant(w);
  return {x,w,u,b,total:u[0]*b[0]+u[1]*b[1]};
}
export default function(fig){
  exhibit(fig,151,(c,w,h,[j])=>{
    const {x,w:v,u,b,total}=transformed(j);
    centred(c,'After rounding each vector',w/2,14);
    [u,b].forEach((a,i)=>a.forEach((t,z)=>bar(c,w,43+28*(2*i+z),(i?'Weight ':'Input ')+(z+1),t/Math.max(...a),num(t,3),i?'two':'one')));
    return 'Before rounding, ('+x.map(t=>num(t,2)).join(', ')+') · ('+v.map(t=>num(t,3)).join(', ')+') = 9. After rounding <b>'+num(total,4)+'</b>. Each pair of bars has its own scale.';
  },{format:[power]});
}
