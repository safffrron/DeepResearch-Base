import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {machine,iterate,improve,scores,actionNames} from '../decisions.js';
export default function(fig) {
  exhibit(fig,202,(c,w,h,[n,d,z])=>{
    const m=machine(.25,d),end=[z,0];
    const x=k=>5+(w-10)*(k-.5)/12;
    centred(c,'Best action by jobs remaining',w/2,11);
    for(let j=1;j<=12;j++){
      const v=iterate(m,1,j-1,end),pi=improve(m,v,1),u=x(j);
      centred(c,String(j),u,37,j===n?'one':'ink-2',11);
      for(let i=0;i<2;i++){
        c.fillStyle=color(pi[i]?'two':'one');c.globalAlpha=j===n?1:.38;
        c.fillRect(u-(w-10)/26,52+i*32,(w-10)/13,26);
        c.globalAlpha=1;
        centred(c,pi[i]?(i?'S':'P'):'R',u,65+i*32,j===n?'paper':'ink-strong',11);
      }
    }
    centred(c,'Top Ready, bottom Worn',w/2,137);
    centred(c,'R run, P pause, S service',w/2,161);
    const v=iterate(m,1,n-1,end),q=scores(m,v,1)[1],pi=improve(m,v,1);
    centred(c,'Tie goes to Run',w/2,188,'ink-3',11);
    return 'Worn with <b>'+n+'</b> jobs. Run '+num(q[0],2)+', service '+num(q[1],2)+'. Choose <b>'+actionNames[1][pi[1]]+'</b>.';
  },{format:[String,String,String]});
}
