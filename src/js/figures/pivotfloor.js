// The rows of a triangular factor must be real vectors with the prescribed Gram matrix.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, series, setRange, tag } from '../explore.js';

export function factor(r,j) {
  // The controls specify exact hundredths. Form their difference on that grid.
  const d=(100+Math.round(100*j))/100, a=Math.sqrt(d), b=r/a, p=(d-r)*(d+r)/d;
  return {d,a,b,p,h:p<0?null:Math.sqrt(p),low:d-r};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,w=>w>=495?294:550,(c,w,h,[raw,shift])=>{
    const r=raw/100, j=shift/100, {a,b,p,h:rise,low}=factor(r,j);
    const wide=w>=495,x=wide?w/4:w/2,y=133,R=77;
    label(c,'Build the second row',x,16,'ink-strong',14);
    const pt=(u,v)=>[x+R*u,y-R*v];
    curve(c,series(161,i=>pt(a*Math.cos(i*Math.PI/80),a*Math.sin(i*Math.PI/80))),'ink-3',1.5);
    ruleLine(c,pt(b,-1.2),pt(b,1.2),p<0?'four':'two',1.5,true);
    pointTo(c,pt(0,0),pt(a,0),'one',2.6);
    if(rise!==null) {
      pointTo(c,pt(0,0),pt(b,rise),'two',2);
      ruleLine(c,pt(b,0),pt(b,rise),'three',3);
      if(rise>0)pin(c,...pt(b,rise),'two',4);
    }
    drag(c,pt(b,0),p<0?'four':'two',px=>setRange(fig,0,100*a*(px-x)/R));
    tag(c,'Pivot   '+num(p,4),x,249,160,p<0?'four':p===0?'two':'three');
    const cx=wide ? .75*w : x, cy=wide?133:406;
    label(c,p<0?'Impossible covariance':'Map the unit circle',cx,cy-117,'ink-strong',14);
    const xy=(u,v)=>[cx+74*u,cy-74*v];
    ruleLine(c,xy(-1.3,0),xy(1.3,0));ruleLine(c,xy(0,-1.3),xy(0,1.3));
    ruleLine(c,xy(-.91,.91),xy(.91,-.91),p<0?'four':'ink-3',1.3,true);
    if(rise!==null){
      const f=t=>xy(a*Math.cos(t),b*Math.cos(t)+rise*Math.sin(t));
      curve(c,series(161,i=>f(i*Math.PI/80)),'three',2);
      for(let i=0;i<24;i++) pin(c,...f(i*Math.PI/12),i<12?'one':'two',2.7);
    } else {
      pointTo(c,[cx,cy],xy(.82,-.82),'four',2);
      tag(c,'Variance < 0',cx,cy,112,'four');
    }
    tag(c,'Smallest λ   '+num(low,2),cx,cy+116,160,low<0?'four':low===0?'two':'three');
    return 'Row two starts at '+num(b,4)+'. '+(p<0?'No real height can complete it. The variance along (1, −1)/√2 is '+num(low,2)+'.':
      p===0?'Height zero. The image is a line, so the strict algorithm stops.':'Its height is <b>'+num(rise,4)+'</b>. Both directions have positive variance.')+
      ' The shift adds '+num(j,2)+' to each variance.';
  },{format:[x=>num(x/100,2),x=>num(x/100,2)],action:i=>{
    const [r,j]=[[100,0],[110,0],[110,10],[110,11]][i];
    setRange(fig,0,r);setRange(fig,1,j);
  }});
}
