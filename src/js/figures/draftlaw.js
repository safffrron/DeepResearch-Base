import {num,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {pct,scaled} from '../press.js';
import {speculate,advance} from '../efficient.js';
export default function(fig){
  exhibit(fig,210,(c,w,h,[v,k,d])=>{
    const u=v/100,p=[.5,.3,.2],q=[u,(1-u)/2,(1-u)/2],a=speculate(p,q);
    centred(c,'Target, draft and overlap',w/2,13);
    for(let i=0;i<3;i++){
      const dx=w/3,x=dx*(i+.5),y=167;
      [p[i],q[i],a.shared[i]].forEach((m,j)=>{
        c.fillStyle=color(['one','two','three'][j]);
        c.fillRect(x+(j-1.45)*dx*.23,y-132*m,dx*.21,132*m);
      });
      centred(c,'ABC'[i],x,186);
    }
    const n=advance(a.alpha,k);
    return 'Accept <b>'+pct(a.alpha)+'</b>. '+(a.correction?'On rejection sample ('+a.correction.map(t=>num(t,3)).join(', ')+').':'No rejection.')+' Mean progress '+num(n,3)+' tokens per pass. Ideal speed ratio <b>'+num(n/(1+k*d/100))+'×</b>.';
  },{format:[scaled,String,scaled]});
}
