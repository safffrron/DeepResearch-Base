import { tile, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { stroke, scaled } from '../press.js';
import { percent } from '../letters.js';
import { bandit } from '../ledger.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,302,(c,w,h,[k,t])=>{
    const q=bandit(.5,k/100,t/100),a=[q.direct,q.weighted,q.dr];
    const X=x=>37+(w-56)*(x-.05)/.95, Y=y=>215-175*y;
    const cols=38, rows=25;
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
      const g=.05+.95*(i+.5)/cols, m=(j+.5)/rows, bias=bandit(.5,g,m).bias;
      tile(c,X(g)-.5*(w-56)/cols,Y(m)-3.5,(w-56)/cols+.3,7.25,bias>0?'two':'one',Math.min(.88,Math.sqrt(Math.abs(bias))),0);
    }
    stroke(c,[X(.5),Y(0)],[X(.5),Y(1)],'three',2);
    stroke(c,[X(.05),Y(.9)],[X(1),Y(.9)],'three',2);
    centred(c,'Predicted success ↑',w/2,14);
    for(const y of [0,.5,1]) centred(c,String(y),18,Y(y));
    for(const x of [.05,.5,1]) centred(c,String(x),X(x),233);
    centred(c,'Assumed logging probability →',w/2,255);
    centred(c,'Low',w*.2,282,'one');centred(c,'Exact',w*.5,282,'three');centred(c,'High',w*.8,282,'two');
    drag(c,[X(k/100),Y(t/100)],'ink-strong',(u,v)=>{
      setRange(fig,0,5+95*(u-37)/(w-56));
      setRange(fig,1,100*(215-v)/175);
    });
    return 'Direct, weighted, doubly robust estimates <b>'+a.map(x=>num(x,3)).join(' / ')+'</b>. Doubly robust bias <b>'+num(q.bias,4)+'</b>. Incorrect propensity and reward estimates can interact.';
  },{format:[percent,scaled]});
}
