import { num } from '../kit.js';
import { centred, exhibit, seq } from '../waymarks.js';
import { path, spot, stroke, scaled } from '../press.js';
export function stretch(z,a) {
  const t=Math.tanh(2*z),x=z+a*t,j=1+2*a*(1-t*t),p=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
  return {x,j,p,q:p/j};
}
export default function(fig) {
  exhibit(fig,297,(c,w,h,[a,t],[mode])=>{
    const f=z=>stretch(z,a/100),pos=u=>w/2+u*(w-26)/10, at=f(t/100);
    for(const y of [108,270]) stroke(c,[pos(-5),y],[pos(5),y]);
    centred(c,'Before',w/2,12);
    centred(c,'After',w/2,170);
    const samples=seq(301,i=>f(i/50-3));
    path(c,samples.map(({p},i)=>[pos(i/50-3),108-200*p]),'one');
    path(c,samples.map(({x,p,q})=>[pos(x),270-200*(mode==='right'?q:p)]),'two');
    for(let i=-12;i<=12;i++){
      const z=i/4;
      stroke(c,[pos(z),112],[pos(f(z).x),143],'ink-3');
      stroke(c,[pos(f(z).x),271],[pos(f(z).x),279],'ink-3');
    }
    spot(c,pos(t/100),108-200*at.p,'one',5);
    spot(c,pos(at.x),270-200*(mode==='right'?at.q:at.p),'two',5);
    return '<b>z = '+num(t/100)+'</b> goes to <b>x = '+num(at.x)+'</b>. Stretch '+num(at.j)+' times. Density '+num(at.p,4)+' becomes '+num(mode==='right'?at.q:at.p,4)+'. '+(mode==='right'?'The mass travels with the interval.':'The height travels unchanged. Where does the extra mass come from?');
  },{format:[scaled,scaled]});
}
