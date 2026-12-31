import {exhibit} from '../waymarks.js';
import {label,tag,pointTo} from '../explore.js';

// Positive normal-range test case. Explicit round-to-nearest, ties to even.
export function half(x){
  if(!x)return 0;
  const q=2**(Math.floor(Math.log2(Math.abs(x)))-10),a=x/q,f=Math.floor(a);
  return q*(f+Number(a-f>.5||a-f===.5&&f%2!==0));
}
export function dotRound(n,halfInputs,narrow){
  const exact=[2049,n,-2048],terms=halfInputs?exact.map(half):exact,states=[0];
  for(const t of terms)states.push((narrow?half:Math.fround)(states.at(-1)+t));
  const target=n+1,rounded=terms.reduce((s,v)=>s+v,0);
  return {exact,terms,states,target,rounded};
}
export default function(fig){
  exhibit(fig,292,(c,w,h,[n],[inputs,acc])=>{
    const {exact,terms,states,target,rounded}=dotRound(n,inputs==='half',acc==='half');
    const m=w/2,g=w*.31;
    for(const [j,name] of ['Original factors   ×   one','Stored operands','Partial sums'].entries()){
      label(c,name,m,15+87*j);
      const a=[exact,terms,states.slice(1)][j];
      a.forEach((v,i)=>{
        const x=m+(i-1)*g;
        tag(c,v,x,48+j*87,Math.min(98,g*.88),['ink-2','one','two'][j]);
        if(j===2&&i<2)pointTo(c,[x,242],[x+g-6,242],'two',1.4);
      });
    }
    label(c,'Reference '+target+'     result '+states[3],m,273,'ink-strong');
    return 'Input error <b>'+(rounded-target)+'</b>. Accumulation error <b>'+(states[3]-rounded)+'</b>. Total error '+(states[3]-target)+'.';
  },{format:[String]});
}
