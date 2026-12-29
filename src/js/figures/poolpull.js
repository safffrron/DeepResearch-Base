import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, handle, setRange, pointTo } from '../explore.js';

export function pooling(y,n,m,k) {
  const a=y+m*k,b=n-y+(1-m)*k;
  return {w:k/(k+n),mu:a/(a+b),sd:Math.sqrt(a*b/((a+b)**2*(a+b+1)))};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,286,(c,w,h,[u,k],[outcome])=>{
    const m=u/100,x=t=>20+t*(w-40),raw=+outcome;
    label(c,'Shared centre '+num(m),w/2,16);
    ruleLine(c,[x(m),43],[x(m),240],'ink-3',1,true);
    drag(c,[x(m),43],'three',s=>setRange(fig,0,Math.round(100*(s-20)/(w-40))));
    const notes=[];
    for(const [i,n] of [1,1000].entries()){
      const {w:part,mu,sd}=pooling(raw*n,n,m,k),y=103+110*i;
      label(c,raw*n+' successes in '+n,w/2,y-31);
      ruleLine(c,[x(0),y],[x(1),y]);
      if(Math.abs(x(raw)-x(mu))>10)pointTo(c,[x(raw),y],[x(mu),y],'two',2);
      pin(c,x(raw),y,'two',5);pin(c,x(mu),y,'one',3.8);
      label(c,'Mean '+num(mu,4)+' · SD '+num(sd,4),w/2,y+27,'one');
      notes.push(n+' trial'+(i?'s':'')+' gives '+num(part*100,2)+'% weight to the shared centre');
    }
    for(let v=0;v<=1;v+=.25)label(c,num(v,2),x(v),268);
    return notes.join('. ')+'.';
  });
}
