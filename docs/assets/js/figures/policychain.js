import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,scaled} from '../press.js';
import {actionNames,machine,policySteps} from '../decisions.js';
export default function(fig) {
  exhibit(fig,257,(c,w,h,[t])=>{
    const steps=policySteps(machine(),t/100);
    const x=i=>w*(i+.5)/3;
    ['Iteration','Ready','Worn'].forEach((s,i)=>centred(c,s,x(i),17));
    steps.forEach(({pi,v,next},j)=>{
      const y=55+66*j;
      stroke(c,[6,y-19],[w-6,y-19],'panel-2',2);
      centred(c,String(j),x(0),y+9);
      for(let i=0;i<2;i++){
        centred(c,actionNames[i][pi[i]],x(i+1),y,pi[i]===next[i]?'ink-2':'two');
        centred(c,num(v[i],2),x(i+1),y+24,'one');
      }
    });
    centred(c,'Amber actions change at the next step',w/2,239,'ink-3',11);
    return '<b>'+steps.length+'</b> exact evaluations, '+(steps.length-1)+' strict policy improvements. The last row is stable.';
  },{format:[scaled]});
}
