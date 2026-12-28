import {num} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {stroke,spot,pct} from '../press.js';
import {avg,sigmoid,logit} from '../letters.js';
export function calibrate(t,groups) {
  const observed=[.1,.4,.6,.9],raw=[.04,.22,.78,.96];
  const probs=raw.map(p=>sigmoid(logit(p)/t));
  const length=4/groups;
  const bins=Array.from({length:groups},(_,i)=>[probs,observed].map(a=>avg(a.slice(i*length,(i+1)*length))));
  const ece=avg(bins.map(([p,f])=>Math.abs(p-f)));
  const brier=avg(probs.map((p,i)=>p**2+observed[i]*(1-2*p)));
  return {bins,ece,brier};
}
export default function(fig) {
  exhibit(fig,w=>Math.min(300,w)+23,(c,w,h,[u],[g])=>{
    const {bins,ece,brier}=calibrate(u/100,+g);
    const s=h-82,x=p=>w/2+(p-.5)*s,y=p=>h-41-p*s;
    stroke(c,[x(0),y(1)],[x(0),y(0)],'ink-3');
    stroke(c,[x(0),y(0)],[x(1),y(0)],'ink-3');
    stroke(c,[x(0),y(0)],[x(1),y(1)],'ink-3',1,true);
    for(const v of [0,.5,1]){
      centred(c,String(v),x(v),y(0)+12);
      centred(c,String(v),x(0)-15,y(v));
    }
    for(const [p,f] of bins){
      stroke(c,[x(p),y(p)],[x(p),y(f)],'two',3);
      spot(c,x(p),y(f),'one',5);
    }
    centred(c,'Fraction right',w/2,16);
    centred(c,'Mean confidence',w/2,h-8);
    return 'Binned absolute gap <b>'+pct(ece)+'</b>. Brier score <b>'+num(brier,4)+'</b>. The grouping changes what you can see.';
  },{format:[v=>num(v/100)]});
}
