// Normalise after discretisation. Both methods see exactly the same targets.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function run(budget,shock,warm){
  const weights=series(12,i=>i<3?(i+1)/3:(1+Math.cos(Math.PI*(i-2)/9))/2);
  const total=weights.reduce((x,y)=>x+y,0);
  const rate=weights.map(t=>warm?budget*t/total:budget/12);
  const path=[2],targets=rate.map((_,i)=>i===shock-1?3:0);
  for(let i=0;i<rate.length;i++)path.push(path[i]+rate[i]*(targets[i]-path[i]));
  return {rate,path,targets,retained:rate.reduce((z,v)=>z*(1-v),1)};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,374,(c,w,h,[shock,n],[budget])=>{
    const plain=run(+budget,shock,false),warm=run(+budget,shock,true);
    const X=t=>16+(w-32)*t/12,Y=v=>133-115*v,Z=v=>278-30*v;
    label(c,'Same total rate   ·   '+budget,w/2,15,'ink-strong',14);
    label(c,'Parameter after each example',w/2,166,'ink-strong',14);
    ruleLine(c,[X(1),Y(0)],[X(12),Y(0)]);
    ruleLine(c,[X(0),Z(0)],[X(12),Z(0)]);
    if(shock)ruleLine(c,[X(shock),34],[X(shock),139],'four',1,true);
    for(const [obj,ink] of [[plain,'two'],[warm,'one']]){
      const trace=obj.rate.map((e,i)=>[X(i+1),Y(e)]);
      curve(c,trace,ink,1.8);trace.forEach(p=>pin(c,...p,ink,2.4));
      curve(c,obj.path.map((z,i)=>[X(i),Z(z)]),ink,1.9);
      pin(c,X(n),Z(obj.path[n]),ink,4.3);
    }
    for(const i of [0,3,6,9,12])label(c,String(i),X(i),297,'ink-3',11);
    ruleLine(c,[X(n),183],[X(n),282],'ink-3',1,true);
    drag(c,[X(n),Z(warm.path[n])],'one',x=>setRange(fig,1,12*(x-16)/(w-32)));
    tag(c,'Flat   '+num(plain.path[n],4),w/2-57,335,110,'two');
    tag(c,'Warm   '+num(warm.path[n],4),w/2+57,335,110,'one');
    return 'At step '+n+', target '+(n?plain.targets[n-1]:'not yet seen')+'. Final values are '+num(plain.path[12],5)+' and '+num(warm.path[12],5)+
      '. Weight retained from the initial point is '+num(plain.retained,5)+' and '+num(warm.retained,5)+' respectively.';
  },{format:[n=>n?String(n):'None'],action:i=>{
    setRange(fig,0,[0,1,6,12][i]);setRange(fig,1,12);
  }});
}
