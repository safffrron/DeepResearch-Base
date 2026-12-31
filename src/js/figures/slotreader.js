import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,setRange} from '../explore.js';

import {findings} from './twolookups.js';
export function memory(width,prefix){
  const records=[2,6,0,3,5,4,7,1],state=Array(width).fill(null);
  for(const a of records.slice(0,prefix))state[a%width]=a;
  return {state,records};
}
export default function(fig){
  exhibit(fig,287,(c,w,h,[k],[size,len])=>{
    const n=+size,{state,records}=memory(n,k),m=w/2,g=Math.min(49,(w-18)/8);
    const X=(j,q)=>m+(j-(q-1)/2)*g;
    label(c,'Write each key to its slot',m,18);
    records.forEach((a,i)=>{
      const ink=i>=k?'ink-3':state.includes(a)?'one':'four';
      tag(c,a,X(i,8),58,g-3,ink);
      if(i<k)ruleLine(c,[X(i,8),75],[X(a%n,n),150],ink,i===k-1?2:.65,i<k-1);
    });
    state.forEach((a,i)=>tag(c,a===null?'·':a,X(i,n),168,g-3,'three'));
    label(c,'Last key in each slot',m,205);
    const hits=findings[+len].slots[Math.log2(n)];
    label(c,hits+' / 512   ·   both hops',m,250,'ink-strong',15);
    return 'The sketch shows key identities to explain overwrites. Each actual slot stores just the latest successor. At '+len+' positions and '+n+' slots, measured exact success <b>'+num(hits/5.12,1)+'%</b>.';
  },{format:[String],action:(i,[k])=>setRange(fig,0,i?0:Math.min(8,k+1))});
}
