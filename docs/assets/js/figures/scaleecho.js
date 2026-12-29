import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function response(beta,width){
  let v=1;
  return series(41,t=>{
    const g=t>0&&t<=width?10:1;
    v=beta*v+(1-beta)*g*g;
    return {g,v,size:g/Math.sqrt(v)};
  });
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,335,(c,w,h,[width,k],[mode])=>{
    const beta=Number(mode),data=response(beta,width),{g,v,size}=data[k];
    const X=t=>17+(w-34)*t/40,Y=z=>133-9.4*z;
    label(c,'Gradient and remembered scale',w/2,16,'ink-strong',14);
    const signal=[[X(0),Y(1)],[X(1),Y(1)],[X(1),Y(10)],[X(width),Y(10)]];
    if(width<40)signal.push([X(width+1),Y(10)],[X(width+1),Y(1)],[X(40),Y(1)]);
    curve(c,signal,'two',1.6);
    curve(c,data.map(({v},t)=>[X(t),Y(Math.sqrt(v))]),'one',2);
    for(const t of [0,10,20,30,40])label(c,String(t),X(t),147,'ink-3',11);
    label(c,'Step size in units of η',w/2,176,'ink-strong',13);
    const Z=s=>265-9*s;
    ruleLine(c,[X(0),Z(1)],[X(40),Z(1)],'ink-3',1,true);
    curve(c,data.map((v,i)=>[X(i),Z(v.size)]),'three',2);
    ruleLine(c,[X(k),29],[X(k),136],'ink-3',1,true);
    pin(c,X(k),Y(g),'two',3.4);pin(c,X(k),Z(size),'three',4.7);
    drag(c,[X(k),Y(Math.sqrt(v))],'one',x=>setRange(fig,1,40*(x-17)/(w-34)));
    tag(c,'RMS   '+num(Math.sqrt(v),3),w/2-57,304,109,'one');
    tag(c,'Step   '+num(size,3),w/2+57,304,109,'three');
    return 'At step '+k+' the gradient is '+g+', the moving square average is '+num(v,4)+' and the step magnitude is <b>'+num(size,4)+'η</b>. '+
      (k>width?'The gradient is back at 1. Old large values still affect its scale.':'The dashed line marks a step of one η.');
  },{action:(i,[width])=>setRange(fig,1,[1,width,width+1,40][i])});
}
