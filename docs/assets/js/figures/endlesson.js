import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {meanRate,plan} from '../decisions.js';
import {pct} from '../press.js';
import {percent} from '../letters.js';
export default function(fig){
  let cached=null;
  exhibit(fig,w=>Math.min(332,w+35),(c,w,h,[n,k,l,u])=>{
    const b=u/100;
    if(cached?.b!==b)cached=plan(44,b);
    const {idx,play,values}=cached,L=Math.min(w-30,h-77),cell=L/13;
    const x=i=>w/2-L/2+i*cell,y=i=>32+L-cell*(i+1);
    centred(c,'Failures upwards, successes right',w/2,11);
    for(let s=0;s<=12;s++)for(let f=0;f<=12;f++){
      const chosen=play[idx(n,s,f)];
      c.fillStyle=color(chosen?'one':'panel-2');
      c.fillRect(x(s),y(f),cell-1,cell-1);
      if(chosen&&meanRate(s,f)<=b){
        c.fillStyle=color('paper');
        c.beginPath();c.arc(x(s)+cell/2,y(f)+cell/2,2.1,0,Math.PI*2);c.fill();
      }
    }
    const s=k,f=l;
    c.strokeStyle=color('two');c.lineWidth=2;
    c.strokeRect(x(s)+1,y(f)+1,cell-3,cell-3);
    centred(c,'Blue tries new, grey takes old',w/2,h-23);
    const id=idx(n,s,f),m=meanRate(s,f),safe=b+values[idx(n-1,s,f)];
    const fresh=m*(1+values[idx(n-1,s+1,f)])+(1-m)*values[idx(n-1,s,f+1)];
    return '<b>'+s+' successes and '+f+' failures</b>. New mean '+pct(m)+'. Start new for '+num(fresh,4)+' or old for '+num(safe,4)+' expected successes. Choose <b>'+(play[id]?'new':'old')+'</b>.';
  },{format:[String,String,String,percent]});
}
