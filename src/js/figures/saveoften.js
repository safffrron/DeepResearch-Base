import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,path,pct} from '../press.js';
import {safeTime,waste} from '../scaling.js';
export default function(fig){
  exhibit(fig,215,(c,w,h,[s,t,k])=>{
    const cmin=s/60,m=t*60,best=safeTime(cmin,m);
    const {x,y}=plot(c,w,h,[0,Math.log(180),0,1],'1 min','180 min');
    [a=>cmin/a,a=>a/(2*m),a=>waste(a,cmin,m)].forEach((f,j)=>{
      const ink=['one','two','three'][j],v=t=>y(Math.min(1,f(t)));
      path(c,Array.from({length:241},(_,i)=>{const z=Math.log(180)*i/240;return [x(z),v(Math.exp(z))];}),ink);
      spot(c,x(Math.log(k)),v(k),ink,3.5);
    });
    centred(c,'Estimated overhead fraction',w/2,11);
    return 'Minimum at about <b>'+num(best,2)+' minutes</b>. At this setting '+pct(waste(k,cmin,m))+'. Log time axis. Values above one are clipped and signal a poor approximation.';
  },{format:[String,String,String]});
}
