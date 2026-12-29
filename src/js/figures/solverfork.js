// Fixed iteration count. The starting value is independent of a, including the warm start.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function solve(a,k,start) {
  let x=start,g=0;
  for(let j=0;j<k;j++){
    g+=( -x-a*g)/4;
    x+=(1-a*x)/4;
  }
  return {x,g,r:1-a*x,dr:-x-a*g};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,335,(c,w,h,[raw,k],[initial])=>{
    const a=raw/100,start=Number(initial),{x,g,r,dr}=solve(a,k,start);
    const X=t=>30+(t-.5)*(w-50)/1.5,Y=t=>226-93*t;
    label(c,'One equation, two functions of a',w/2,16,'ink-strong',14);
    for(const y of [0,1,2]) {
      label(c,String(y),12,Y(y),'ink-3',11);ruleLine(c,[X(.5),Y(y)],[X(2),Y(y)],'panel-2');
    }
    for(const t of [.5,1,1.5,2])label(c,num(t,1),X(t),243,'ink-2',11);
    ruleLine(c,[X(a),33],[X(a),Y(0)],'ink-3',1,true);
    function path(f,y,slope,ink){
      curve(c,series(151,i=>[X(.5+i/100),Y(f(.5+i/100))]),ink,2.3);
      const lo=Math.max(.5,a-.21),hi=Math.min(2,a+.21);
      ruleLine(c,[X(lo),Y(y+slope*(lo-a))],[X(hi),Y(y+slope*(hi-a))],ink,1.3,true);
      pin(c,X(a),Y(y),ink,5);
    }
    path(t=>1/t,1/a,-1/a**2,'two');
    path(t=>solve(t,k,start).x,x,g,'one');
    drag(c,[X(a),Y(x)],'one',u=>setRange(fig,0,50+150*(u-30)/(w-50)));
    tag(c,'K steps  '+num(g,3),w/2-57,278,110,'one');
    tag(c,'Exact  '+num(-1/a**2,3),w/2+57,278,110,'two');
    label(c,'Slopes at a = '+num(a,2),w/2,313);
    return 'After '+k+' steps, x = <b>'+num(x,5)+'</b>. The exact solution is '+num(1/a,5)+'. Residual '+num(r,5)+
      ', residual slope '+num(dr,5)+'. '+(Math.abs(r)<1e-10&&Math.abs(dr)>.00001?'The values agree. Their slopes still differ.':'');
  },{format:[a=>num(a/100,2)],action:(i,[,k])=>{
    if(!i){setRange(fig,0,100);setRange(fig,1,1)}
    else setRange(fig,1,i===1?Math.min(48,k+1):48);
  }});
}
