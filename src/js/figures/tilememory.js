import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, tile, tag, ruleLine, series, handle, setRange } from '../explore.js';

export const scores=[1,0,3,-1,2,2,4,0], values=[2,-1,0,3,2,1,-2,1];
export function sweep(s=scores,v=values){
  let m=-Infinity,z=0,a=0;
  return s.map((x,i)=>{
    const next=Math.max(x,m), old=Math.exp(m-next), add=Math.exp(x-next);
    z=old*z+add;a=old*a+add*v[i];m=next;
    return {m,z,a,y:a/z};
  });
}
export function cost(n,phase) {
  const d=1024,h=16, decode=phase==='step', dense=phase==='full';
  const pairs=decode?n:dense?n*n:n*(n+1)/2;
  return {mult:2*pairs*d,cache:2*n*d*2,scores:dense?2*h*n*n:0,
    tile:2*(decode?1:64)*64,weights:h*pairs};
}
export default function(fig){
  const drag=handle(fig), trace=sweep();
  exhibit(fig,w=>w<510?436:279,(c,w,h,[k,j],[phase])=>{
    const n=2**k,q=cost(n,phase), narrow=w<510;
    const mid=narrow?w/2:w*.23, left=mid-82;
    label(c,'Query rows × key columns',mid,13,'ink-2',11);
    for(let r=0;r<8;r++)for(let col=0;col<8;col++){
      const active=r===7&&col===j-1, skip=phase==='step'&&r!==7;
      const ink=active?'two':skip||col>r?'ink-3':'one';
      const opacity=active?.95:skip?.06:col>r?(phase==='full'?.36:.04):r===7&&col<j?.8:.26;
      tile(c,left+20.5*col,31+20.5*r,19,19,ink,opacity);
    }
    const X=t=>left+10+(t-1)*20.5;
    ruleLine(c,[X(1),207],[X(8),207]);
    drag(c,[X(j),207],'two',u=>setRange(fig,1,1+(u-X(1))/20.5));
    const x=narrow?w/2:w*.72,y=narrow?236:31, s=trace[j-1];
    label(c,'Last row  ·  key '+j+' of 8',x,y,'ink-strong');
    label(c,'Score '+scores[j-1]+'     Value '+values[j-1],x,y+25,'two');
    tag(c,'Maximum  '+s.m,x,y+57,166,'one',25);
    label(c,'Weight sum  '+num(s.z,4),x,y+88);
    label(c,'Weighted sum  '+num(s.a,4),x,y+111);
    tag(c,'Output  '+num(s.y,4),x,y+144,166,'three');
    label(c,'After eight keys  '+num(trace.at(-1).y,4),w/2,h-14,'ink-2',11);
    const mib=x=>num(x/2**20,2)+' MiB';
    return n.toLocaleString('en-US')+' tokens · Attention multiplies <b>'+q.mult.toLocaleString('en-US')+'</b> · Full score array <b>'+mib(q.scores)+'</b> · '+
      (q.scores?'': 'One score tile <b>'+q.tile+' bytes</b> · ')+
      'Stored K and V <b>'+mib(q.cache)+'</b>.';
  },{format:[k=>String(2**k),String],action:(i,[,j])=>setRange(fig,1,i?8:j%8+1)});
}
