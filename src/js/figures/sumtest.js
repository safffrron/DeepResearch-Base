import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,pin,handle,setRange,tile} from '../explore.js';

export function tolerance(n,scale,test){
  const u=2**-24,k=n-1,limit=k*u/(1-k*u)*scale;
  const error={exact:0,small:.001,off:1,bad:Infinity}[test];
  return {limit,error,pass:Number.isFinite(error)&&error<=limit};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,259,(c,w,h,[n,mass],[test])=>{
    const {limit,error,pass}=tolerance(n,2**mass,test),m=w/2;
    const X=v=>m+Math.sign(v)*Math.log10(1+Math.abs(v)*1e8)*(w-40)/22;
    label(c,'Absolute error around the reference',m,17);
    tile(c,X(-limit),68,X(limit)-X(-limit),53,'three',.23);
    ruleLine(c,[15,96],[w-15,96]);
    ruleLine(c,[m,56],[m,130],'ink-2');
    label(c,'0',m,144);
    if(Number.isFinite(error))pin(c,X(error),96,pass?'three':'four',6);
    else {
      tile(c,m-57,78,114,36,'panel',1,5);
      tag(c,'Nonfinite',m,96,113,'four');
    }
    label(c,'Bound  ±'+limit.toExponential(3),m,175,'three');
    ruleLine(c,[24,210],[w-24,210]);
    drag(c,[24+(w-48)*mass/16,210],'one',x=>setRange(fig,1,16*(x-24)/(w-48)));
    label(c,'Sum of magnitudes   '+2**mass,m,242);
    return (pass?'<b>Inside the bound.</b>':'<b>Reject.</b>')+' '+(Number.isFinite(error)?'Absolute discrepancy '+error+'. The bound allows for '+(n-1)+' rounded additions.':'A finite answer was required. Stop before the tolerance comparison.');
  },{format:[String,v=>String(2**v)]});
}
