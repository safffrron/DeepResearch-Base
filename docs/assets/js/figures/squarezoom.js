import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, series, curve, handle, pin, setRange } from '../explore.js';

export function zoom(n,z,mode) {
  const a=mode==='zero'?0:mode==='local'?.5:.5*Math.sqrt(n);
  return {theta:a/Math.sqrt(n), linear:2*a*z, actual:2*a*z+z*z};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig, 285, (c,w,h,[n,r],[mode])=>{
    const z=r/10,{theta,linear,actual}=zoom(n,z,mode);
    const x=t=>20+(w-40)*(t+2)/4, f=t=>zoom(n,t,mode), a=f(2).actual;
    const floor=Math.min(-1,f(-2).linear),y=t=>243-191*(t-floor)/(a-floor);
    label(c,'Magnified error in T²',w/2,14);
    label(c,'tangent',w*.25,34,'two');label(c,'exact',w*.75,34,'one');
    ruleLine(c,[x(-2),y(0)],[x(2),y(0)]);
    ruleLine(c,[x(0),y(floor)],[x(0),y(a)],'ink-3',1,true);
    ruleLine(c,[x(-2),y(f(-2).linear)],[x(2),y(f(2).linear)],'two',2);
    curve(c,series(121,i=>[x(i/30-2),y(f(i/30-2).actual)]),'one',2.6);
    ruleLine(c,[x(z),y(actual)],[x(z),y(linear)],'three',3);
    pin(c,x(z),y(linear),'two',4);
    drag(c,[x(z),y(actual)],'one',u=>setRange(fig,1,Math.round(40*(u-20)/(w-40)-20)));
    for(const t of [-2,-1,0,1,2])label(c,t===0?'z = 0':t,x(t),264);
    return 'θ = ' + num(theta,3) + '. Multiply the error by n to see <b>' + num(actual) + '</b> = ' +
      num(linear) + ' from the slope + ' + num(z*z) + ' from curvature. The unscaled error is ' + num(actual/n,5) + '.';
  },{format:[String,v=>num(v/10,1)],action(i,[n,r]){setRange(fig,1,-r);}});
}
