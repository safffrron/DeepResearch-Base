import {color,num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {scaled,pct} from '../press.js';
export default function(fig){
  exhibit(fig,206,(c,w,h,[u,n])=>{
    const g=u/100;
    centred(c,'Weight on the next 80 rewards',w/2,14);
    for(let j=0;j<80;j++){
      c.fillStyle=color(j<n?'one':'two');
      c.fillRect(5+j*(w-10)/80,160-120*g**j,Math.max(1,(w-10)/80-1),120*g**j);
    }
    centred(c,'First '+n+' in blue',w/2,184);
    return 'First '+n+' rewards carry <b>'+pct(1-g**n)+'</b> of total weight. Unit stream '+num(1/(1-g))+'. Omitted tail '+num(g**n/(1-g),3)+'.';
  },{format:[scaled,String]});
}
