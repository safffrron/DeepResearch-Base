// An arrow means the implication holds for EVERY sequence. A witness must
// satisfy the premise and fail the conclusion, all relative to the stated limit.
import { exhibit } from '../waymarks.js';
import { label, pointTo, tag, tile } from '../explore.js';

export const names=['Mean square','Mean','Almost sure','Probability','Distribution'];
export const edges=[[0,1],[1,3],[2,3],[3,4]];
export const examples=[
  ['Small spike',[0,1,1,1,1],'The first absolute moment falls like 1/√n while the second stays at 1.'],
  ['Tall spike',[0,0,1,1,1],'Every fixed positive rank eventually escapes, but the first moment stays at 1.'],
  ['Sweeping interval',[1,1,0,1,1],'A round of short intervals visits every rank once. The second moment tends to zero.'],
  ['Reflected rank',[0,0,0,0,1],'U and 1 − U have the same law. Half the ranks still differ by more than ½.']
];
export function beats(example,challenge){
  const [,modes]=examples[example], [from,to]=edges[challenge];
  return Boolean(modes[to]&&!modes[from]);
}
export default function(fig){
  let choice=null,previous=null;
  exhibit(fig,348,(c,w,h,values,[q])=>{
    if(previous!==q)choice=null;
    previous=q;
    const challenge=Number(q),[from,to]=edges[challenge];
    const cx=w/2,s=Math.min(91,(w-114)/2);
    const nodes=[[cx-s,75],[cx-s,144],[cx+s,144],[cx,212],[cx,275]];
    label(c,'Can you reverse this arrow?',cx,16,'ink-strong',14);
    label(c,names[to]+'  →  '+names[from],cx,38,'two',13);
    for(const [i,j] of edges){
      const [u,v]=nodes[i],[x,y]=nodes[j];
      pointTo(c,[u,v+16],[x,y-16],from===i?'two':'ink-3',from===i?2.4:1.4);
    }
    const result=choice===null?null:examples[choice],ok=result&&beats(choice,challenge);
    for(const [i,[x,y]] of nodes.entries()){
      const ink=result?(result[1][i]?'three':'four'):'ink-2';
      if(!result&&[from,to].includes(i))tile(c,x-56,y-18,112,36,'two',.15,6);
      tag(c,names[i],x,y,107,ink);
    }
    label(c,result?(ok?'Counterexample found':'Try a different sequence'):'Choose a sequence to test',cx,320,result?(ok?'three':'four'):'ink-2',13);
    if(!result)return 'Proposed implication <b>'+names[to]+' → '+names[from]+'</b>. Pick an example that passes the first test and fails the second.';
    const [,m]=result;
    return '<b>'+result[0]+'.</b> '+result[2]+' '+(ok?'The reverse implication fails.':!m[to]?'The premise already fails.':'The conclusion also holds.')+
      ' Converges in the green modes ('+names.filter((_,i)=>m[i]).join(', ').toLowerCase()+').';
  },{action:i=>{choice=i===4?null:i}});
}
