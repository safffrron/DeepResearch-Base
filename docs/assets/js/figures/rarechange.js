import { tile, label, wheel, pointTo } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { binaryKL, percent } from '../letters.js';
export default function(fig) {
  exhibit(fig,344,(c,w,h,[u,t])=>{
    const p=u/1000,q=t/100,d=binaryKL(.5,q);
    const cell = Math.min(11,(w-10)/25);
    label(c,'1,000 units of old occupancy',w/2,17);
    for(let i=0;i<1000;i++) tile(c,w/2+(i%25-12.5)*cell,38+Math.floor(i/25)*4,cell-1,3,i<u?'two':'ink-3',i<u?1:.24,1);
    label(c,u+' reach the changed state',w/2,218,'two');
    for(const [i,m,title] of [[0,.5,'Before'],[1,q,'After']]){
      const x=w*(i ? .75 : .25);
      wheel(c,x,275,32,[[m,'two'],[1-m,'panel-2']],.72);
      label(c,pct(m),x,275,'two',11);
      label(c,title,x,325);
    }
    pointTo(c,[w/2-15,275],[w/2+15,275]);
    return 'The policy changes only where the old distribution places '+pct(p)+' of its mass. Mean divergence <b>'+num(p*d,5)+'</b> nats, maximum <b>'+num(d,5)+'</b>.';
  },{format:[v=>pct(v/1000),percent]});
}
