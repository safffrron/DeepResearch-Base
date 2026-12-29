import { ruleLine, pointTo, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
import { distortion } from '../efficient.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,318,(c,w,h,[a,b])=>{
    const r=a/100,f=b/100,base=distortion(.4,f,0),loss=distortion(.4,f,r),other=distortion(.4,-f,r);
    // The output loss is the squared length of a vector sum. The two
    // channel directions are unit vectors with inner product rho.
    const s = Math.min(102,(w-26)/2.8), o=[w/2,146], m=[o[0]+.4*s,146];
    const at=v=>[m[0]+s*v*r,m[1]-s*v*Math.sqrt(Math.max(0,1-r*r))];
    centred(c,'Rounding errors as vectors',w/2,15);
    ruleLine(c,at(-1),at(1),'ink-3',1,true);
    pointTo(c,o,m,'ink-3',3.5);
    pointTo(c,m,at(-f),'two',2);
    ruleLine(c,o,at(-f),'two',1.7,true);
    pointTo(c,m,at(f),'one',2.5);
    ruleLine(c,o,at(f),'one',2,true);
    pin(c,...o,'ink-strong',4);
    pin(c,...at(-f),'two',4);
    drag(c,at(f),'one',(x,y)=>setRange(fig,1,100*((x-m[0])*r-(y-m[1])*Math.sqrt(Math.max(0,1-r*r)))/s));
    centred(c,'Actual '+num(loss,3),w*.25,271,'one');
    centred(c,'Flipped '+num(other,3),w*.75,271,'two');
    centred(c,'Ignoring correlation   '+num(base,3),w/2,296);
    return 'Actual '+num(loss,3)+', sign flipped '+num(other,3)+', uncorrelated '+num(base,3)+'. The cross term contributes <b>'+num(.8*f*r,3)+'</b>. Flipping the second error '+(other===loss?'leaves the loss unchanged.':other<loss?'improves the result.':'makes it worse.');
  },{action:(_, [,b])=>setRange(fig,1,-b),format:[scaled,scaled]});
}
