import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct} from '../press.js';
import {pipe} from '../scaling.js';
export default function(fig){
  exhibit(fig,252,(c,w,h,[p,m])=>{
    const r=pipe(p,m),s=(w-32)/r.slots,v=175/p;
    centred(c,'Time →',w/2,12);
    for(const [j,row] of r.rows.entries()){
      centred(c,String(j),11,37+v*(j+.5),'ink-2',11);
      c.fillStyle=color('panel-2');c.fillRect(24,37+v*j,s*r.slots,v-3);
      for(const a of row){
        c.fillStyle=color(a.forward?'one':'two');c.fillRect(24+s*a.start,37+v*j,s-.85,v-3);
        if(s>19)centred(c,String(a.index+1),24+s*(a.start+.5),35+v*(j+.5),'paper',10);
      }
    }
    centred(c,r.work+' busy slots of '+r.slots+' per stage',w/2,232);
    return 'Utilisation <b>'+pct(r.util)+'</b>. Bubble fraction '+pct(1-r.util)+'. Extra time relative to ideal '+pct(1/r.util-1)+'.';
  },{format:[String,String]});
}
