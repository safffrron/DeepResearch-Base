import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export const loss=x=>(x*x-1)**2/2;
export function local(x,damping){
  const r=x*x-1,g=2*x*r,gn=4*x*x,extra=2*r,h=gn+extra;
  return {g,gn,h,extra,next:gn+damping?x-g/(gn+damping):null};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,340,(c,w,h,[raw],[mode])=>{
    const x=raw/100,d=Number(mode),{g,gn,h:H,extra,next}=local(x,d);
    const X=v=>18+(v+1.5)*(w-36)/3,Y=v=>163-v*113;
    label(c,'True loss and two local models',w/2,16,'ink-strong',14);
    ruleLine(c,[X(-1.5),Y(0)],[X(1.5),Y(0)]);
    for(const t of [-1,0,1])label(c,String(t),X(t),219,'ink-2');
    c.save();c.beginPath();c.rect(8,35,w-16,169);c.clip();
    curve(c,series(201,i=>[X(i*.015-1.5),Y(loss(i*.015-1.5))]),'ink-strong',2);
    for(const [v,ink] of [[H,'two'],[gn+d,'one']]){
      curve(c,series(101,i=>{
        const t=(i-50)/65;
        return [X(x+t),Y(loss(x)+g*t+v*t*t/2)];
      }),ink,2.2);
    }
    if(next!==null&&Math.abs(next)<=1.5){
      ruleLine(c,[X(x),Y(loss(x))],[X(next),Y(loss(next))],'three',1.1,true);
      pin(c,X(next),Y(loss(next)),'three',5);
    }
    c.restore();
    drag(c,[X(x),Y(loss(x))],'one',u=>setRange(fig,0,300*(u-18)/(w-36)-150));
    tag(c,'JᵀJ   '+num(gn,3),w/2-57,252,108,'one');
    tag(c,'Omit   '+num(extra,3),w/2+57,252,108,'two');
    label(c,'True curvature   '+num(H,3),w/2,285,H<0?'four':'ink-strong',13);
    label(c,next===null?'No unique step':'Proposed x   '+num(next,3)+(Math.abs(next)>1.5?'  (outside)':''),w/2,314,'three');
    return 'Current loss '+num(loss(x),4)+'. '+(next===null?'The linearised residual is constant.':
      'The blue model proposes a point with actual loss <b>'+num(loss(next),4)+'</b>. '+(loss(next)>loss(x)?'This would increase the loss.':''));
  },{format:[x=>num(x/100,2)],action:i=>setRange(fig,0,[0,25,100][i])});
}
