import {exhibit,centred,sign} from '../waymarks.js';
import {pct,bar} from '../press.js';
import {percent} from '../letters.js';
import {codebook} from '../counter.js';
export default function(fig) {
  exhibit(fig,211,(c,w,h,[n,k,e])=>{
    const m=n+k,p=codebook(n,m,e/100);
    for(let i=0;i<m;i++){
      const x=(i+.5)*w/m,dir=i<n?1:-1;
      sign(c,[dir,1],x,40,Math.min(20,w/m*.43));
      centred(c,'A',x,71);
    }
    centred(c,m?'Examples in the prompt':'Empty prompt',w/2,11);
    bar(c,w,110,'A = right',p,pct(p));
    bar(c,w,145,'A = left',1-p,pct(1-p),'two');
    centred(c,'New sign points right',w/2,186);
    return 'For the new sign, the posterior probability that the code is <b>A</b> is <b>'+pct(p)+'</b>. Assumes independent transcription errors.';
  },{format:[String,String,percent]});
}
