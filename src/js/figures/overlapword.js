import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,handle,setRange,tile} from '../explore.js';

export function borders(word){
  const b=[0,0];
  for(let i=2;i<=word.length;i++){
    let k=b[i-1];
    while(k&&word[k]!==word[i-1])k=b[k];
    b[i]=k+(word[k]===word[i-1]);
  }
  const chain=[];
  for(let i=word.length;i;i=b[i])chain.push(i);
  return chain;
}
export default function(fig){
  const drag=handle(fig),input=fig.querySelector('input');
  exhibit(fig,269,(c,w,h,[pos],[word])=>{
    const n=word.length,k=Math.min(n,pos),s=Math.min(28,(w-10)/(2*n-1)),u=w/2-(2*n-1)*s/2, chain=borders(word);
    if(+input.max!==n){input.max=n;if(k!==pos)setRange(fig,0,k)}
    label(c,'Overlap   '+k+' / '+n,w/2,16);
    for(let i=0;i<n;i++){
      const x=u+i*s,y=x+(n-k)*s;
      tile(c,x,44,s-1,31,'one',.15);
      label(c,word[i],x+s/2,60,'ink-strong',Math.floor(Math.min(14,s)));
      const ink=i>=k?'ink-3':word[n-k+i]===word[i]?'three':'four';
      if(i<k)label(c,ink==='three'?'✓':'×',y+s/2,89,ink,11);
      tile(c,y,103,s-1,31,ink,.15);
      label(c,word[i],y+s/2,119,ink,Math.floor(Math.min(14,s)));
    }
    const start=u+s/2;
    ruleLine(c,[start,153],[start+(n-1)*s,153]);
    drag(c,[start+(n-k)*s,153],'one',x=>setRange(fig,0,n-(x-start)/s));
    label(c,chain.includes(k)?'Full overlap match':'Stake lost',w/2,183,chain.includes(k)?'three':'four');
    label(c,'Surviving lengths',w/2,208);
    chain.forEach((a,i)=>tag(c,a+'',w/2+(i-(chain.length-1)/2)*39,239,34,a===k?'three':'one'));
    const base=n===11?26:2;
    return 'Expected wait <b>'+chain.reduce((s,v)=>s+base**v,0).toLocaleString('en-US')+'</b>. '+(chain.includes(k)?'This entrant receives '+(base**k).toLocaleString('en-US')+'.':'No payout at this length.');
  },{action:(i,[k],[word])=>{const a=borders(word);setRange(fig,0,a.find(v=>v<k)??a[0])}});
}
