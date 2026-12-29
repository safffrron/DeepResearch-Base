import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pin, ruleLine, series, curve } from '../explore.js';

export function whiten(l,floor,mode){
  const gain=mode==='drop'||(mode==='exact'&&!l)?0:1/Math.sqrt(Math.max(l,mode==='floor'?floor:0));
  return {gain,variance:l*gain**2,jump:.01*gain};
}
export default function(fig){
  exhibit(fig,w=>w<440?445:243,(c,w,h,[power],[variance,mode])=>{
    const l=+variance,floor=10**(-power),a=whiten(l,floor,mode),stack=w<440;
    const pts=series(40,i=>[Math.SQRT2*Math.cos(i*Math.PI/20),Math.sqrt(2*l)*Math.sin(i*Math.PI/20)]);
    for(let j=0;j<=1;j++){
      const cx=stack?w/2:w*(.25+.5*j),cy=stack?105+220*j:114;
      const g=j?a.gain:1,s=Math.min(51,(stack?w:w/2)/3.8);
      label(c,j?'Transformed':'In principal axes',cx,cy-90);
      ruleLine(c,[cx-1.6*s,cy],[cx+1.6*s,cy]);
      ruleLine(c,[cx,cy-1.5*s],[cx,cy+1.5*s]);
      const xy=([u,v])=>[cx+s*u,cy-s*v*g];
      curve(c,[...pts,pts[0]].map(xy),'one',1.3);
      pts.forEach(p=>pin(c,...xy(p),'one',2.3));
      const p=xy([.6,0]),q=xy([.6,.01]);
      ruleLine(c,p,q,'two',2.5);pin(c,...p,'ink-strong',4.2);pin(c,...q,'two',3.6);
      label(c,'Gap '+num(.01*g,3),cx,cy+91,'two');
    }
    return 'Weak-axis gain <b>'+num(a.gain,2)+'</b>. Output variance '+num(a.variance,4)+'. '+
      (mode==='exact'&&!l?'Full whitening is impossible. Showing the pseudoinverse on the support.':'The same 0.01 input perturbation becomes '+num(a.jump,3)+'.');
  },{format:[v=>(10**-v).toFixed(v)]});
}
