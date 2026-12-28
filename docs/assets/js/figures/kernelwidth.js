import { num } from '../kit.js';
import { exhibit,centred,seq } from '../waymarks.js';
import { path,scaled,pct,bar } from '../press.js';
import { pdf } from '../diffusion.js';
// X0 is a fair sign. Earlier cumulative signal variance c, last transition noise beta.
export function kernel(x,c,beta) {
  const a=c*(1-beta),u=Math.sqrt(c)*beta/(1-a),v=Math.sqrt(1-beta)*(1-c)/(1-a);
  const p=1/(1+Math.exp(-2*Math.sqrt(a)*x/(1-a)));
  const var0=(1-c)*beta/(1-a),spread=4*u*u*p*(1-p);
  const l=v*x-u, r=v*x+u, mean=v*x+(2*p-1)*u;
  return {p,var0,spread,mean,exact:z=>(1-p)*pdf(z,l,var0)+p*pdf(z,r,var0)};
}
export default function(fig) {
  exhibit(fig,228,(c,w,h,[x,signal,noise],[type])=>{
    const q=kernel(x/100,signal/100,noise/100);
    const approximate=z=>pdf(z,q.mean,q.var0+(type==='total'?q.spread:0));
    const scale=144*Math.sqrt(2*Math.PI*q.var0);
    for(const [f,ink] of [[q.exact,'one'],[approximate,'two']]){
      path(c,seq(361,i=>[9+(w-18)*i/360,154-scale*f(i/60-3)]),ink);
    }
    centred(c,'−3',12,170);centred(c,'0',w/2,170);centred(c,'3',w-12,170);
    bar(c,w,206,'Right',q.p,pct(q.p));
    return 'Reverse mean <b>'+num(q.mean,3)+'</b>. Within-branch variance '+num(q.var0,3)+', between branches '+num(q.spread,3)+'. Total <b>'+num(q.var0+q.spread,3)+'</b>.';
  },{format:[scaled,scaled,scaled]});
}
