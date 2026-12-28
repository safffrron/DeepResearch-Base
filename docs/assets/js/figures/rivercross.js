import { num } from '../kit.js';
import { centred,exhibit,seq } from '../waymarks.js';
import { path,plot,scaled,spot } from '../press.js';
export function current(t,rho){
  const variance=(1-t)**2+t*t+2*rho*t*(1-t);
  return {variance,slope:(2*t-1)*(1-rho)/variance};
}
export default function(fig) {
  exhibit(fig,239,(c,w,h,[u,r])=>{
    const t=u/100,rho=r/100,{variance,slope}=current(t,rho);
    const {x,y}=plot(c,w,h,[0,1,-2,2],'Noise','Data');
    for(const v of [-1.8,-1.2,-.6,0,.6,1.2,1.8]){
      const ink=v>0?'one':'two';
      path(c,seq(81,i=>[x(i/80),y(v*Math.sqrt(current(i/80,rho).variance))]),v===0?'ink-3':ink,1.6);
      spot(c,x(t),y(v*Math.sqrt(variance)),ink,3);
    }
    centred(c,'Paths of the learnt field',w/2,10);
    return 'At time '+num(t)+' the variance is <b>'+num(variance,4)+'</b>. The field multiplies position by <b>'+num(slope,3)+'</b>.';
  },{format:[scaled,scaled]});
}
