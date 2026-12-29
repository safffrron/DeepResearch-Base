// A continuum of inputs maps to a single value. The dots are evenly spaced probes.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function clipped(d,t) {
  const atom=d/3,continuous=Math.min(Math.max(t,0),3-d)/3;
  return {atom,continuous,cdf:t<0?0:Math.min(1,atom+continuous),mean:(3-d)**2/6};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,391,(c,w,h,[raw,cut],[mode])=>{
    const d=raw/10,t=cut/10,{atom,continuous,cdf,mean}=clipped(d,t);
    const X=x=>21+x*(w-42)/3;
    label(c,'Input before subtracting d',w/2,14,'ink-strong',14);
    for(const y of [46,137])ruleLine(c,[X(0),y],[X(3),y]);
    for(const i of [0,1,2,3])label(c,String(i),X(i),30,'ink-2',11);
    for(const u of series(30,i=>(i+.5)/10)){
      const x=Math.max(0,u-d),ink=u<d?'two':'one';
      ruleLine(c,[X(u),46],[X(x),137],ink,1);
      pin(c,X(u),46,ink,2.6);pin(c,X(x),137,ink,2.6);
    }
    drag(c,[X(d),46],'two',u=>setRange(fig,0,30*(u-21)/(w-42)));
    label(c,'Clipped output',w/2,156,'ink-strong',13);
    const Y=y=>305-107*y;
    for(const v of [0,1])label(c,String(v),10,Y(v),'ink-3',11);
    ruleLine(c,[X(0),Y(0)],[X(3),Y(0)]);
    ruleLine(c,[X(0),Y(0)],[X(0),Y(atom)],'two',2.4,true);
    curve(c,[[X(0),Y(atom)],[X(3-d),Y(1)],[X(3),Y(1)]],'one',2);
    pin(c,X(0),Y(atom),'two',5);
    ruleLine(c,[X(t),Y(0)],[X(t),Y(cdf)],'three',1.3,true);
    pin(c,X(t),Y(cdf),'three',4);
    for(let i=0;i<=3;i++)label(c,String(i),X(i),321,'ink-2',11);
    label(c,'CDF   ·   jump at zero = '+num(atom,3),w/2,182,'two',12);
    const prob=mode==='include'?cdf:continuous;
    tag(c,'Event   '+num(prob,3),w/2-57,360,109,'three');
    tag(c,'Mean   '+num(mean,3),w/2+57,360,109,'one');
    return 'P(L = 0) = '+num(atom,4)+'. The continuous part contributes '+num(continuous,4)+' up to '+num(t,1)+
      '. '+(mode==='include'?'Including':'Excluding')+' zero gives probability <b>'+num(prob,4)+'</b>. The green point always shows the full CDF.';
  },{format:[v=>num(v/10,1),v=>num(v/10,1)],action:i=>{
    const [d,t]=[[0,10],[10,10],[10,0],[30,10]][i];
    setRange(fig,0,d);setRange(fig,1,t);
  }});
}
