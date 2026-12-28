import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {plot,spot,path} from '../press.js';
import {pow,accumulate} from '../scaling.js';
export default function(fig){
  exhibit(fig,216,(c,w,h,[n,k],[f])=>{
    const d=pow(-k),q=accumulate(+f,d,n),top=Math.ceil(Math.max(...[q.direct,q.master,q.copy].map(l=>(1-l.at(-1))/d),n));
    const {x,y}=plot(c,w,h,[0,n,0,top],'Start',String(n));
    [q.direct,q.master,q.copy].forEach((a,j)=>{
      const ink=['two','one','three'][j];
      path(c,a.map((v,i)=>[x(i),y((1-v)/d)]),ink,1.6);spot(c,x(n),y((1-a.at(-1))/d),ink,3);
    });
    centred(c,'Change in units of one update',w/2,10);
    return 'Step '+d.toExponential(2)+'. Direct <b>'+num(q.direct.at(-1),7)+'</b>. Master '+num(q.master.at(-1),7)+'. Working copy '+num(q.copy.at(-1),7)+'.';
  },{format:[String,String]});
}
