import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,path,scaled} from '../press.js';
import {play} from '../dispatch.js';
export default function(fig){
  exhibit(fig,222,(c,w,h,[n,k],[mode])=>{
    const log=play(mode,500,k/100),q=log[n-1],{x,y}=plot(c,w,h,[1,500,0,2],'Round 1','500');
    for(const [s,ink] of [['now','two'],['avg','one']]){
      path(c,log.map(r=>[x(r.i),y(r[s].gap)]),ink,1.5);
      spot(c,x(n),y(q[s].gap),ink);
    }
    centred(c,'Gap against exact best replies',w/2,10);
    return 'Average regrets '+num(q.avg.upper-q.pay,4)+' and '+num(q.pay-q.avg.lower,4)+'. Sum <b>'+num(q.avg.gap,4)+'</b>. Current policy gap '+num(q.now.gap,4)+'.';
  },{format:[String,scaled]});
}
