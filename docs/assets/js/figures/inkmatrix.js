import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct} from '../press.js';
import {percent} from '../letters.js';
import {response,game} from '../dispatch.js';
export default function(fig){
  exhibit(fig,202,(c,w,h,[a,b])=>{
    const x=a/100,y=b/100,r=response(x,y),d=(w-60)/2;
    for(let i=0;i<2;i++){
      centred(c,i?'Amber':'Blue',60+(i+.5)*d,15);
      centred(c,i?'Amber':'Blue',26,69+i*79);
      for(let j=0;j<2;j++){
        const px=60+j*d,py=36+i*79,p=(i?1-x:x)*(j?1-y:y);
        c.fillStyle=color('panel-2');c.fillRect(px+3,py,d-6,64);
        centred(c,String(game[i][j]),px+d/2,py+15,'ink',15);
        centred(c,pct(p),px+d/2,py+36,'ink-2',11);
        c.fillStyle=color(i===j?'one':'two');c.fillRect(px+3,py+53,(d-6)*p,11);
      }
    }
    return 'Mean payment <b>'+num(r.pay,4)+'</b>. Row can gain '+num(r.upper-r.pay,4)+' and column can save '+num(r.pay-r.lower,4)+' by changing alone.';
  },{format:[percent,percent]});
}
