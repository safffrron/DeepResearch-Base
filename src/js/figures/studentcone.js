// Five normal observations. Horizontal coordinate z = √5 (mean − μ0),
// vertical coordinate r = length of the centred residual. No σ needed.
import { color, num } from '../kit.js';
import { bell } from '../waves.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, setRange, tag } from '../explore.js';

export function score(z,r,reuse) {
  const den=reuse?Math.hypot(r,z)/Math.sqrt(5):r/2;
  const t=z/den,s=Math.abs(t)/Math.hypot(2,t);
  return {t,F:t*t,tail:(1-s)**2*(1+s/2)};
}
export function trials(n) {
  let seed=345;
  const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)+.5)/4294967296;
  const pairs=[];
  for(let j=0;j<n;j++){
    const v=Array.from({length:5},()=>bell(next));
    const z=v.reduce((s,x)=>s+x,0)/Math.sqrt(5),r=Math.hypot(...v.map(x=>x-z/Math.sqrt(5)));
    pairs.push([z,r]);
  }
  return pairs;
}
export default function(fig){
  const drag=handle(fig),data=trials(5000);
  exhibit(fig,351,(c,w,h,[a,b],[mode])=>{
    const reuse=mode==='all',z=a/10,r=b/10,{t,F,tail}=score(z,r,reuse);
    const X=v=>w/2+(w-43)*v/8,Y=v=>224-43*v;
    label(c,'Residual length r',w/2,14,'ink-strong',14);
    const threshold=2.776445105;
    if(!reuse)for(const sign of [-1,1]){
      curve(c,[[X(0),Y(0)],[X(4*sign),Y(0)],[X(4*sign),Y(8/threshold)],[X(0),Y(0)]],'four',1);
      c.fillStyle=color('four');c.save();c.globalAlpha=.09;c.fill();c.restore();
    }
    ruleLine(c,[X(0),Y(0)],[X(0),Y(4.5)]);ruleLine(c,[X(-4),Y(0)],[X(4),Y(0)]);
    for(const j of [-4,-2,0,2,4])label(c,String(j),X(j),238,'ink-3',11);
    for(const j of [1,2,3,4])label(c,String(j),9,Y(j),'ink-3',11);
    let count=0;
    data.forEach(([u,v],i)=>{
      const reject=Math.abs(score(u,v,reuse).t)>threshold;
      if(reject)count++;
      if(i<440&&Math.abs(u)<=4&&v<4.5)pin(c,X(u),Y(v),reject?'four':'ink-3',reject?2.2:1.35);
    });
    ruleLine(c,[X(0),Y(0)],[X(z),Y(r)],'two',2);
    drag(c,[X(z),Y(r)],'two',(x,y)=>{
      setRange(fig,0,80*(x-w/2)/(w-43));setRange(fig,1,10*(224-y)/43);
    });
    label(c,'Mean coordinate z',w/2,257,'ink-strong',13);
    tag(c,(reuse?'Ratio   ':'t   ')+num(t,3),w/2-57,291,110,'two');
    tag(c,'Squared   '+num(F,2),w/2+57,291,110,'one');
    label(c,'Beyond cutoff   '+count+' of 5,000',w/2,329,reuse?'four':'three',13);
    return (reuse?'The numerator is also inside the denominator. The t cutoff has no 5% interpretation here.':
      'Under the normal null, two-sided tail probability <b>'+num(tail,5)+'</b>. The squared ratio has an F(1, 4) law.')+
      ' Of 5,000 simulated null samples, '+num(count/50,2)+'% cross ±2.776. The plot shows the first 440 within its axes.';
  },{format:[x=>num(x/10,1),x=>num(x/10,1)],action:i=>{
    const [z,r]=[[30,20],[15,10],[0,20],[30,10]][i];setRange(fig,0,z);setRange(fig,1,r);
  }});
}
