import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {cost} from '../scaling.js';
export default function(fig){
  exhibit(fig,186,(c,w,h,[a,b,k])=>{
    const z=cost(a,b,k),s=(w-10)/z.separate;
    const rect=(start,y,len,ink)=>{c.fillStyle=color(ink);c.fillRect(5+s*start,y,Math.max(.5,s*len-.8),22);};
    for(let i=0;i<k;i++){
      rect((a+b)*i,36,a,'one');rect((a+b)*i+a,36,b,'two');
      const start=i*Math.max(a,b);
      rect(start,109,a,'one');rect(start+a,139,b,'two');
    }
    centred(c,'Serial   '+z.separate+' ms',w/2,14);
    centred(c,'Overlapped   '+z.overlap+' ms',w/2,88);
    return 'Steady interval <b>'+Math.max(a,b)+' ms</b>. Speedup for the whole finite run '+num(z.separate/z.overlap,2)+'×.';
  },{format:[String,String,String]});
}
