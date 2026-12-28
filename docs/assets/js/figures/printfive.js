import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,plot,spot,path,pct} from '../press.js';
import {percent} from '../letters.js';
import {licence,contract,blue} from '../dispatch.js';
export default function(fig){
  exhibit(fig,219,(c,w,h,[k,n])=>{
    const p=k/100,m=licence(p,n),a=licence(blue,n),{x,y}=plot(c,w,h,[0,12,0,1],'0 tests','12');
    stroke(c,[x(0),y(contract)],[x(12),y(contract)],'ink-3',1,true);
    for(const [v,ink] of [[p,'one'],[blue,'two']]){
      path(c,Array.from({length:13},(_,i)=>[x(i),y(v**i)]),ink);
      spot(c,x(n),y(v**n),ink);
    }
    centred(c,'Chance of passing every test',w/2,10);
    return 'Model <b>'+num(m.rush,4)+'</b>, actual '+num(a.rush,4)+'. The break-even rate per test is '+pct(m.boundary)+'.';
  },{format:[percent,String]});
}
