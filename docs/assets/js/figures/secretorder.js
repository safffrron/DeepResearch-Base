import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,ruleLine,tag,handle,setRange,tile,pin,wheel} from '../explore.js';

export function counterfactual(b,e,g=.75){
  const weights=[g*b,g*(1-b)],forced=[2*weights[0],weights[1]];
  const value=(forced[0]+forced[1])/2,delta=forced.map(v=>v-value);
  const plus=delta.map(t=>Math.max(0,t)),den=plus[0]+plus[1],next=den?plus[0]/den:.5;
  const avg=(.5*e+.8*next)/(e+.8);
  return {weights,forced,value,delta,next,avg,leak:forced[0]+forced[1],floor:Math.min(2*avg,1-avg)};
}

export default function(fig){
  const drag=handle(fig);
  exhibit(fig,348,(c,w,h,[buyer,entry],[mode])=>{
    const e=entry/100,b=buyer/100,cf=mode==='cf',m=w/2;
    const {weights,value,delta,next,avg,leak,floor}=counterfactual(b,e);
    label(c,cf?'Force entry  ·  count all orders':'Actual entry  ·  count visits',m,15);
    tag(c,'Line open  0.75',m,48,116,'ink-2',27);
    for(const i of [0,1]){
      const x=i?w*.76:w*.24,ink=i?'two':'one';
      const a=weights[i]*(cf?1:e);
      ruleLine(c,[m,62],[x,93],ink,1+6*a);
      label(c,i?'Secret A':'Secret B',x,106,ink);
      label(c,num(a,4),x,125,ink);
      ruleLine(c,[x,137],[x,158],ink,1+6*a);
    }
    tile(c,w*.12,155,w*.76,35,'ink-2',.09,17);
    for(const x of [w*.24,w*.76])pin(c,x,172,'ink-strong',4);
    label(c,'One choice',m,172,'ink-strong',11);
    const a=cf?1:e;
    label(c,'Choose B   '+num(delta[0]*a,3),w*.25,210,'one',11);
    label(c,'Choose A   '+num(delta[1]*a,3),w*.75,210,'two',11);
    ruleLine(c,[20,237],[w-20,237]);
    drag(c,[20+e*(w-40),237],'three',u=>setRange(fig,1,100*(u-20)/(w-40)));
    label(c,'Entry in round 1   '+entry+'%',m,258);
    for(const [j,p,name] of [[1,.5,'Round 1'],[3,next,'Round 2'],[5,avg,'Mixture']]){
      const x=w*j/6;
      wheel(c,x,295,20,[[p,'one'],[1-p,'two']]);
      label(c,num(p,2),x,295,'ink-strong',10);
      label(c,name,x,331);
    }
    return 'Round 1, before entry weighting, earns '+num(value,3)+' legally or '+num(leak,3)+' with a peek. The mixture stocks Blue with probability <b>'+num(avg,3)+'</b>. Best reply per filled order is '+(Math.abs(3*avg-1)<1e-8?'either ink':avg>1/3?'Amber':'Blue')+', leaving '+num(floor,3)+' (shortfall '+num(2/3-floor,3)+').';
  },{format:[v=>num(v/100),v=>num(v/100)]});
}
