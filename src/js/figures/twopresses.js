import {color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {randomFrom} from '../maze.js';
import {pct,bar} from '../press.js';
import {known,meanRate} from '../decisions.js';
export default function(fig) {
  let seed=0,rng,p,history,reveal;
  function reset(){
    rng=randomFrom('printing-'+seed++);p=rng();history=[];reveal=false;
  }
  reset();
  exhibit(fig,200,(c,w,h)=>{
    const used=history.filter(([i])=>i),s=used.filter(([,x])=>x).length;
    const total=history.filter(([,x])=>x).length;
    centred(c,'Old above, new below',w/2,13);
    for(let i=0;i<12;i++){
      const x=(i+.5)*w/12,r=Math.min(w/28,10);
      for(let k=0;k<2;k++){
        const y=47+34*k;
        const item=history[i],filled=item?.[0]===k;
        c.fillStyle=color(!filled?'panel-2':item[1]?'three':'two');
        c.fillRect(x-r,y-r,2*r,2*r);
        if(filled)centred(c,item[1]?'1':'0',x,y,'paper',11);
      }
    }
    bar(c,w,130,'Old rate',known,pct(known));
    bar(c,w,169,'New mean',meanRate(s,used.length-s),pct(meanRate(s,used.length-s)),'two');
    return '<b>'+total+' successes in '+history.length+' jobs.</b> '+(reveal||history.length===12?'True new rate '+pct(p)+'. Start another shop to play again.':(12-history.length)+' jobs left. The true rate is fixed for this shop.');
  },{action:i=>{
    if(i===3)reset();
    else if(i===2)reveal=true;
    else if(!reveal&&history.length<12)history.push([i,rng()<(i?p:known)]);
  }});
}
