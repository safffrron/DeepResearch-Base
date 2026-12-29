import { handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred, seq } from '../waymarks.js';
import { path, scaled, pct, stroke, spot } from '../press.js';
import { pdf } from '../diffusion.js';
// X0 is a fair sign. Earlier cumulative signal variance c, last transition noise beta.
export function kernel(x,c,beta) {
  const a=c*(1-beta),u=Math.sqrt(c)*beta/(1-a),v=Math.sqrt(1-beta)*(1-c)/(1-a);
  const p=1/(1+Math.exp(-2*Math.sqrt(a)*x/(1-a)));
  const var0=(1-c)*beta/(1-a),spread=4*u*u*p*(1-p);
  const l=v*x-u, r=v*x+u, mean=v*x+(2*p-1)*u;
  return {left:l,right:r,p,var0,spread,mean,exact:z=>(1-p)*pdf(z,l,var0)+p*pdf(z,r,var0)};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,260,(c,w,h,[x,signal,noise],[type])=>{
    const q=kernel(x/100,signal/100,noise/100);
    const approximate=z=>pdf(z,q.mean,q.var0+(type==='total'?q.spread:0));
    const scale=144*Math.sqrt(2*Math.PI*q.var0);
    for(const [f,ink] of [[q.exact,'one'],[approximate,'two']]){
      path(c,seq(361,i=>[9+(w-18)*i/360,154-scale*f(i/60-3)]),ink);
    }
    centred(c,'−3',12,170);centred(c,'0',w/2,170);centred(c,'3',w-12,170);
    for (const [m, prob] of [[q.left, 1 - q.p], [q.right, q.p]]) {
      const u = 9 + (w - 18) * (m + 3) / 6;
      stroke(c,[u,154],[u,154-scale*q.exact(m)],'one',1,true);
      spot(c,u,154,'one',2+4*Math.sqrt(prob));
    }
    centred(c,'Reading',40,208);
    stroke(c,[83,208],[w-18,208]);
    drag(c,[83+(w-101)*(x+150)/300,208],'ink-strong',u=>setRange(fig,0,300*(u-83)/(w-101)-150));
    centred(c,'Branch weights   '+pct(1-q.p)+'  ·  '+pct(q.p),w/2,241,'one');
    return 'Branch means '+num(q.left)+' and '+num(q.right)+', right weight '+pct(q.p)+'. Reverse mean <b>'+num(q.mean,3)+'</b>. Within-branch variance '+num(q.var0,3)+', between branches '+num(q.spread,3)+'. Total <b>'+num(q.var0+q.spread,3)+'</b>.';
  },{format:[scaled,scaled,scaled]});
}
