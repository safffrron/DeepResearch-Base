import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot,scaled} from '../press.js';
import {weights,groups,power,packing} from '../efficient.js';
export default function(fig){
  exhibit(fig,192,(c,w,h,[g,v])=>{
    const k=2**g,{q,scales,mse}=groups(k,v/100),dx=(w-10)/16;
    const y=a=>76-14*a;
    centred(c,scales.length+' scale'+(k===16?'':'s')+'   ·   '+num(packing(16,4,k).effective)+' bits / weight',w/2,14);
    stroke(c,[5,76],[w-5,76]);
    weights.forEach((a,i)=>{
      const x=5+(i+.5)*dx;
      if(i&&i%k===0)stroke(c,[x-dx/2,26],[x-dx/2,183],'ink-3',1,true);
      stroke(c,[x-2,76],[x-2,y(a)],'one',3);
      stroke(c,[x+2,76],[x+2,y(q[i])],'two',3);
      spot(c,x+2,y(q[i]),'two',2);
    });
    return 'Mean squared error <b>'+num(mse,5)+'</b>. '+q.filter(x=>x===0).length+' of 16 become zero. The first step is '+num(scales[0],4)+' and the last is '+num(scales.at(-1),4)+'.';
  },{format:[power,scaled]});
}
