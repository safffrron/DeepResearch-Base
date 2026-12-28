import { num } from '../kit.js';
import { exhibit, centred, seq } from '../waymarks.js';
import { path, spot, stroke, scaled } from '../press.js';
export const ripple=(u,a)=>1+a*Math.cos(2*Math.PI*u);
export const logBound=a=>Math.log((1+Math.sqrt(1-a*a))/2);
export default function(fig) {
  exhibit(fig,222,(c,w,h,[m,v])=>{
    const a=m/100,u=v/100,x=t=>18+t*(w-36)/3,y=q=>188-q*76;
    for(let i=0;i<=3;i++){
      stroke(c,[x(i),y(0)],[x(i),y(2.1)]);
      if (i!==3) centred(c,'1/3',x(i+.5),207);
    }
    stroke(c,[x(0),y(1)],[x(3),y(1)],'ink-3',1,true);
    path(c,seq(301,i=>[x(i/100),y(ripple(i/100,a))]),'one');
    for(let k=0;k<3;k++) spot(c,x(k+u),y(ripple(u,a)),'two');
    centred(c,'Density relative to uniform',w/2,12);
    return 'Each bin still has mass <b>1/3</b>. At the marked offsets the density is <b>'+num(ripple(u,a)/3,3)+'</b>. True log mass '+num(-Math.log(3),3)+', uniform lower bound <b>'+num(logBound(a)-Math.log(3),3)+'</b> nats.';
  },{format:[scaled,scaled]});
}
