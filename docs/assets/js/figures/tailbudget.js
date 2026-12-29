// Strict cutoffs matter. For the square-root tower the worst retained tail
// occurs at K²+1, regardless of the horizontal range currently drawn.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function tail(n,k,mode){
  const root=mode==='root',height=root?Math.sqrt(n):n,mean=height/n;
  const first=(root?k*k:k)+1;
  return {height,mean,kept:height>k?mean:0,first,worst:root?1/Math.sqrt(first):1};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,352,(c,w,h,[k,n],[mode])=>{
    const {height,kept,first,worst}=tail(n,k,mode);
    const X=j=>23+Math.log2(j)*(w-47)/10,Y=v=>199-145*v;
    label(c,'Which spike beats the cutoff?',w/2,16,'ink-strong',14);
    label(c,'Tail expectation at each n',w/2,36,'ink-2',12);
    for(const v of [0,.5,1]){
      ruleLine(c,[X(1),Y(v)],[X(1024),Y(v)],'panel-2');
      label(c,String(v),10,Y(v),'ink-3',10);
    }
    for(const i of [1,4,16,64,256,1024])label(c,String(i),X(i),215,'ink-2',11);
    const path=series(1024,i=>[X(i+1),Y(tail(i+1,k,mode).mean)]);
    curve(c,path,'ink-3',1.2);
    ruleLine(c,[X(1),Y(0)],[X(first-1),Y(0)],'one',2);
    ruleLine(c,[X(first-1),Y(0)],[X(first),Y(worst)],'one',1,true);
    curve(c,path.slice(first-1),'one',2.2);
    ruleLine(c,[X(first),45],[X(first),Y(0)],'two',1,true);
    pin(c,X(first),Y(worst),'two',5);
    ruleLine(c,[X(n),Y(kept)],[X(n),Y(0)],'ink-2',1,true);
    drag(c,[X(n),Y(kept)],'one',x=>setRange(fig,1,2**(10*(x-23)/(w-47))));
    label(c,'n   ·   each tick multiplies by 4',w/2,237);
    tag(c,'Here   '+num(kept,3),w/2-57,273,109,'one');
    tag(c,'Worst   '+num(worst,3),w/2+57,273,109,'two');
    label(c,'First surviving n = '+first,w/2,318,'ink-strong',13);
    return 'At n = '+n+' the height is '+num(height,3)+', '+(height>k?'above':'at or below')+' K = '+k+
      '. The worst tail over <b>all</b> positive integers is '+num(worst,5)+'. '+(mode==='root'?'It tends to zero as K grows.':'There is always a taller spike with mean 1.');
  },{action:(i,[k,n],[mode])=>{
    const f=tail(n,k,mode).first;
    if(i<2)setRange(fig,1,f-1+i);
    else setRange(fig,0,i===2?Math.min(k*2,30):2);
  }});
}
