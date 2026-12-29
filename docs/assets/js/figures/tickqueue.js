import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct} from '../press.js';
import {schedule,jobs} from '../efficient.js';
export default function(fig){
  exhibit(fig,177,(c,w,h,[k],[mode])=>{
    const s=schedule(k,mode==='continuous'),dx=(w-8)/s.time,dy=110/k;
    centred(c,s.time+' rounds   ·   '+pct(s.busy)+' busy',w/2,15);
    for(let j=0;j<k;j++)for(let t=0;t<s.time;t++){
      c.fillStyle=color('panel-2');c.fillRect(4+t*dx,36+j*dy,dx-1,dy-4);
    }
    jobs.forEach((length,i)=>{
      const x=4+dx*s.start[i],y=36+dy*s.lane[i],ink=['one','two','three','four'][i%4];
      c.save();c.globalAlpha=.28;c.fillStyle=color(ink);
      c.fillRect(x,y,dx*length-1,dy-4);c.restore();
      centred(c,String(i+1),x+(dx*length-1)/2,y+(dy-4)/2,'ink',dx<14?10:12);
    });
    centred(c,'Time moves to the right',w/2,161);
    return 'Completion rounds <b>'+s.end.join(', ')+'</b>. Mean finish '+num(s.mean,2)+' rounds. All eight finish by round '+s.time+'.';
  });
}
