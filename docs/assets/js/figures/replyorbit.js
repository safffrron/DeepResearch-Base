import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot,path} from '../press.js';
import {play} from '../dispatch.js';
export default function(fig){
  exhibit(fig,261,(c,w,h,[n],[mode])=>{
    const hist=play(mode,n),q=hist.at(-1),side=Math.min(w-46,192),x=a=>(w-side)/2+side*a,y=b=>225-side*b;
    c.strokeStyle=color('ink-3');c.strokeRect(x(0),y(1),side,side);
    centred(c,'Column chance of Blue ↑',w/2,12);
    centred(c,'Row chance of Blue →',w/2,247);
    stroke(c,[x(0),y(1/3)],[x(1),y(1/3)],'ink-3',1,true);
    stroke(c,[x(1/3),y(0)],[x(1/3),y(1)],'ink-3',1,true);
    if(n>1){
      path(c,hist.map(v=>[x(v.x),y(v.y)]),'two',1.25);
      path(c,hist.map(v=>[x(v.mx),y(v.my)]),'one',1.7);
    }
    spot(c,x(q.x),y(q.y),'two',5);spot(c,x(q.mx),y(q.my),'one',4);spot(c,x(1/3),y(1/3),'three',3);
    return 'Current pair ('+num(q.x,3)+', '+num(q.y,3)+'). Mean pair <b>('+num(q.mx,3)+', '+num(q.my,3)+')</b>. Gap of mean pair '+num(q.avg.gap,4)+'.';
  },{format:[String]});
}
