import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, tile, tag } from '../explore.js';

// The reference arrow, answer A, answer B. A concealed system name never enters the judge.
const cards=[
 ['Left','Left','Turn right'],['Right','Right','Right'],['Right','Turn right','Left'],
 ['Left','Right','Left'],['Left','Turn left','Left'],['Right','Turn left','Right'],
 ['Left','Turn right','Right'],['Right','Right','Turn right']
];
const display=['B','A','B','B','A','A','B','A'];
export const sample=['A','T','A','B','T','B','T','T'];
const opposite=x=>x==='A'?'B':'A';
export function judge(i,first){
  const [gold,a,b]=cards[i];
  const score=(x,key)=>2*Number(x.toLowerCase().endsWith(gold.toLowerCase()))+Number(x.includes(' '))+Number(first===key);
  const d=score(a,'A')-score(b,'B');
  return d>0?'A':d<0?'B':'T';
}
export function review(votes){
  const rows=votes.flatMap((v,i)=>v?[{v,a:judge(i,'A'),b:judge(i,'B')}]:[]);
  const match=rows.reduce((s,r)=>s+Number(r.a===r.v)+Number(r.b===r.v),0);
  const stable=rows.filter(r=>r.a===r.b);
  return {n:rows.length,match,stable:stable.length,agree:stable.filter(r=>r.a===r.v).length};
}
export default function(fig){
  let i=0,votes=Array(8).fill(null),example=false;
  exhibit(fig,322,(c,w,h)=>{
    const [gold,a,b]=cards[i],first=display[i],second=opposite(first);
    label(c,'Case '+(i+1)+' / 8    ·    Notice says '+gold,w/2,14,'ink-strong');
    [first,second].forEach((key,j)=>{
      const x=w*(.25+j*.5);
      label(c,j?'Second':'First',x,44);
      tag(c,key==='A'?a:b,x,73,Math.min(140,w*.46),votes[i]===key?'three':'one');
    });
    if(votes[i]){
      label(c,(example?'Sample vote':'Your vote')+'   '+votes[i],w/2,109);
      label(c,'First was '+first+'    ·    Second was '+second,w/2,130,'ink-2',11);
      label(c,'Judge   AB → '+judge(i,'A')+'     BA → '+judge(i,'B'),w/2,162,'ink-strong');
    }else{
      label(c,'Which answer follows the notice?',w/2,119);
      label(c,'Equal correctness is a tie.',w/2,144,'ink-2',11);
    }
    votes.forEach((v,j)=>{
      const x=w/2+(j-3.5)*Math.min(w/8,40);
      const same=judge(j,'A')===judge(j,'B');
      const ink=!v?'ink-3':!same?'two':v===judge(j,'A')?'three':'four';
      tile(c,x-12,191,24,30,ink,.18);
      label(c,v||'·',x,206,ink);
    });
    const r=review(votes);
    label(c,'Exact agreement   '+(r.n?r.match+' / '+(2*r.n):'awaiting votes'),w/2,251,'ink-strong');
    label(c,'Stable   '+r.stable+' of '+r.n+'    ·    Stable and agree   '+r.agree,w/2,285,'ink-2',11);
    return (example?'Illustrative labels.':'Local votes only.')+' '+r.n+' of 8 reviewed. '+(r.n?'Judge agreement across both orders <b>'+num(50*r.match/r.n,1)+'%</b>. Amber marks order changes.':'Choose first, second or tie before revealing the judge.');
  },{action:k=>{
    if(k<3){
      if(example){votes.fill(null);example=false;}
      votes[i]=[display[i],opposite(display[i]),'T'][k];
    }
    if(k===3)i=(i+1)%8;
    if(k===4){votes=sample.slice();example=true;}
    if(k===5){votes.fill(null);example=false;i=0;}
  }});
}
