import {exhibit,centred} from '../waymarks.js';
import {color,num} from '../kit.js';
import {signTest} from '../counter.js';
import {pct} from '../press.js';
export default function(fig) {
  exhibit(fig,220,(c,w,h,[d,t])=>{
    const a=t+d,b=t,win=40,fail=100-win-a-b;
    const step=Math.min(16,(w-26)/10),pad=w/2-4.5*step;
    for(let i=0;i<100;i++){
      c.fillStyle=color(i<win?'three':i<win+a?'one':i<win+a+b?'two':'panel-2');
      c.fillRect(pad+(i%10-.39)*step,14+Math.floor(i/10)*step,step*.78,step*.78);
    }
    centred(c,'Both right '+win+'  ·  Both wrong '+fail,w/2,195,'ink-2',11);
    const p=signTest(a,b);
    return 'A '+pct((win+a)/100)+', B '+pct((win+b)/100)+'. A alone <b>'+a+'</b>, B alone <b>'+b+'</b>. Exact two-sided p '+(p<.0001?'below 0.0001':num(p,4))+'.';
  },{format:[String,String]});
}
