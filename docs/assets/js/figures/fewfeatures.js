import { ruleLine, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
import { sum } from '../letters.js';
export const target=[1,.65,.32,.09];
export function sparse(cost,mode) {
  const v=target.map(x=>mode==='l1'?Math.max(0,x-cost):(x*x>2*cost?x:0));
  const count=v.filter(x=>x>0).length;
  const error=.5*sum(v.map((x,i)=>(x-target[i])**2));
  return {v,count,error,total:error+cost*(mode==='l1'?sum(v):count)};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,282,(c,w,h,[k],[mode])=>{
    const {v,count,error,total}=sparse(k/100,mode);
    const threshold = mode==='l1'?k/100:Math.sqrt(2*k/100);
    const X = x=>24+(w-48)*x/1.45, Y = y=>217-174*y;
    for(const t of [0,.5,1]){
      ruleLine(c,[X(t),34],[X(t),217],'panel-2',1.4);
      centred(c,String(t),X(t),234);
    }
    const a = Math.min(1.15,threshold);
    ruleLine(c,[X(0),Y(0)],[X(threshold),Y(0)],'one',2);
    if(mode==='count') ruleLine(c,[X(threshold),Y(0)],[X(threshold),Y(a)],'one',1,true);
    if(threshold<1.15) ruleLine(c,[X(threshold),Y(mode==='l1'?0:threshold)],[X(1.15),Y(mode==='l1'?1.15-threshold:1.15)],'one',2);
    ruleLine(c,[X(0),Y(0)],[X(1.15),Y(1.15)],'ink-3',1,true);
    v.forEach((x,i)=>{
      const u = X(target[i]);
      ruleLine(c,[u,Y(target[i])],[u,Y(x)],'ink-3',1);
      pin(c,u,Y(target[i]),'ink-3',3);
      pin(c,u,Y(x),'one',4);
    });
    centred(c,'Recovered ↑',65,18,'one');
    centred(c,'Cutoff '+num(threshold),w-53,18,'two');
    centred(c,'Original coordinate →',w/2,264);
    drag(c,[X(threshold),Y(0)],'two',u=>{
      const t = Math.max(0,1.45*(u-24)/(w-48));
      setRange(fig,0,100*(mode==='l1'?t:t*t/2));
    });
    return 'Recovered ['+v.map(x=>num(x,2)).join(', ')+']. <b>'+count+'</b> active coordinates. Half squared error <b>'+num(error,4)+'</b>. Penalised objective <b>'+num(total,4)+'</b>.';
  },{format:[scaled]});
}
