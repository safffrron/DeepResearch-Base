import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot} from '../press.js';
import {percent} from '../letters.js';
import {search,labels,mean} from '../dispatch.js';
export default function(fig){
  exhibit(fig,246,(c,w,h,[n,seed,k])=>{
    const r=search(seed,k/100,[n])[0];
    const loc=[[w*.2,88],[w*.71,88],[w*.41,190],[w*.82,190]];
    centred(c,'Choose contract',w/2,13);
    for(let j=0;j<4;j++){
      const [x,y]=loc[j],edge=r.edges[j],start=j<2?[w/2,31]:[w*.71,132];
      const active=j<2?j===r.a:r.b===j-2;
      stroke(c,start,[x,y-16],active?'one':'ink-3',active?2.5:1);
      spot(c,x,y-16,active?'one':'ink-3',3);
      centred(c,['Ordinary','Rush','Blue','Amber'][j],x,y,'ink-2',12);
      centred(c,edge.visits+' · '+(edge.visits?num(mean(edge),3):'–'),x,y+21,active?'one':'ink-3',11);
    }
    return 'Last simulation <b>'+labels[1+r.b]+'</b> paid '+num(r.r,1)+'. Plan now <b>'+labels[r.plan]+'</b>. True expected fee '+num(r.actual,4)+'.';
  },{format:[String,String,percent]});
}
