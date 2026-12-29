// Try eliminating a scalar block, or permute the two equations and try again.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pointTo, tag, tile } from '../explore.js';

export const examples=[
  [[0,1,3],[1,2,7]], [[0,1,3],[1,0,1]], [[1,1,4],[1,1,4]]
];

export function eliminate(rows,choice) {
  const order=choice===0?[0,1]:[1,0], col=choice===1?1:0;
  const [p,q]=order.map(i=>rows[i]);
  if (!p[col]) return null;
  const ratio=q[col]/p[col], reduced=q.map((v,k)=>v-ratio*p[k]);
  const s=reduced[1-col], answer=[0,0];
  if(!s) return {ratio,reduced,s,answer:null};
  answer[1-col]=reduced[2]/s;
  answer[col]=(p[2]-p[1-col]*answer[1-col])/p[col];
  return {ratio,reduced,s,answer};
}
export default function(fig) {
  let choice=0;
  exhibit(fig,272,(c,w,h,_,[j])=>{
    const rows=examples[j], state=eliminate(rows,choice);
    const d=Math.min(83,(w-30)/3), X=k=>w/2+(k-1)*d;
    ['x','y','right side'].forEach((t,k)=>label(c,t,X(k),16));
    rows.forEach((row,i)=>row.forEach((v,k)=>{
      const chosen=i===Number(choice!==0)&&k===Number(choice===1);
      tag(c,String(v),X(k),51+39*i,d*.86,chosen?(state?'one':'four'):'ink-2',31);
    }));
    if(state){
      pointTo(c,[w/2,110],[w/2,137]);
      state.reduced.forEach((v,k)=>tag(c,num(v,1),X(k),162,d*.86,k===2?'ink-strong':k===Number(choice!==1)?'three':'ink-2'));
      label(c,'Remaining pivot   '+num(state.s,2),w/2,204,'three');
    } else {
      tile(c,18,138,w-36,40,'four',.08);
      label(c,'Zero pivot. Try another route.',w/2,158,'four',14);
    }
    const result=!state?'No division possible':state.answer?'x = '+num(state.answer[0],1)+'    y = '+num(state.answer[1],1):'Infinitely many solutions';
    label(c,result,w/2,242,'ink-strong',15);
    return 'Pivot choice <b>'+['A','D','row exchange, then x'][choice]+'</b>. '+
      (!state?'This step is blocked. We know nothing yet about uniqueness.':
       'Elimination multiplier '+num(state.ratio,2)+'. '+(state.answer?result+'.':'The remaining row is 0 = 0. One variable is free.'));
  },{action:i=>{choice=i;}});
}
