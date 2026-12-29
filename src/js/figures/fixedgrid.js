import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot,path,scaled} from '../press.js';
import {grid} from '../efficient.js';
export default function(fig){
  exhibit(fig,148,(c,w,h,[bits,v],[type])=>{
    const g=grid(bits,type==='sym'),u=v/100,t=g.value(u),x=a=>10+(a+3.5)*(w-20)/7;
    centred(c,'input  '+num(u),w/2,14,'one');
    stroke(c,[x(-3.5),72],[x(3.5),72]);
    for(let i=g.min;i<=g.max;i++){
      const p=x(g.s*(i-g.z));
      stroke(c,[p,62],[p,82],i===g.z?'ink':'ink-3',i===g.z?2:1);
    }
    path(c,[[x(u),37],[x(u),54],[x(t),90],[x(t),109]],'ink-3',1.3);
    spot(c,x(u),37,'one',5);spot(c,x(t),109,'two',5);
    centred(c,'code '+g.code(u)+'   →   '+num(t,3),w/2,133,'two');
    return 'Step <b>'+num(g.s,4)+'</b>, zero point '+g.z+'. Range '+num(g.value(-4))+' to '+num(g.value(4))+'. Signed error '+num(t-u,4)+'.';
  },{format:[String,scaled]});
}
