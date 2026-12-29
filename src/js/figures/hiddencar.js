import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, curve, series } from '../explore.js';

export function observe(r,b,v) {
  let x=1,u=v;
  return series(9,()=>{
    const result=[x,u];x=r*x+b*u;u*=r;
    return result;
  });
}
export default function(fig) {
  exhibit(fig,331,(c,w,h,[v],[rate,link])=>{
    const r=+rate,b=+link,traces=[observe(r,b,1),observe(r,b,v)];
    for(const k of [0,1]){
      const y0=81+k*154,scale=52/Math.max(1,...traces.flatMap(q=>q.map(u=>Math.abs(u[k]))));
      label(c,k?'Hidden coordinate':'Sensor output',w/2,y0-65);
      ruleLine(c,[17,y0],[w-17,y0]);
      for(const [i,path] of traces.entries()){
        const pts=path.map((q,j)=>[17+(w-34)*j/8,y0-q[k]*scale]);
        curve(c,pts,i?'two':'one',i?1.6:2.6);
        for(const p of pts)pin(c,...p,i?'two':'one',i?2:4);
      }
    }
    label(c,'t = 0',28,310);label(c,'t = 8',w-28,310);
    return 'Initial hidden values 1 and '+v+'. Output gap at time 1 is <b>'+num(Math.abs(b*(1-v)))+
      '</b>. '+(r<1?'Decaying':'Growing')+' dynamics. '+(b?'Observable. A 0.01 error in the second reading shifts the inferred initial hidden value by '+num(.01/b)+'.':'Unobservable. The second coordinate never reaches this sensor.');
  });
}
