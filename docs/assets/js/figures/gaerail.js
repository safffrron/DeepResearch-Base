import {num,color} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {scaled,stroke} from '../press.js';
import {advantage,deltas,g} from '../returns.js';
export default function(fig) {
  exhibit(fig,209,(c,w,h,[t,v])=>{
    const l=t/100,values=[10,5,v],d=deltas(values);
    stroke(c,[7,98],[w-7,98]);
    centred(c,'Signed contributions to advantage',w/2,12);
    d.forEach((a,i)=>{
      const z=a*(g*l)**i,x=(i+.5)*w/5;
      c.fillStyle=color(z>=0?'one':'two');c.fillRect(x-w*.065,98,w*.13,-z*12);
      centred(c,num(z,2),x,98-z*12+(z>=0?-12:12),'ink-2',11);
      centred(c,'δ'+i,x,187);
    });
    return 'Advantage at the first action <b>'+num(advantage(0,l,values),4)+'</b>. Last value contributes '+num(.9**5*l**4*v,4)+' relative to a true end.';
  },{format:[scaled,String]});
}
