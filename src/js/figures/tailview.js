import {exhibit} from '../waymarks.js';
import {label,series,tag,setRange,tile} from '../explore.js';

export function tail(by,bx,packed){
  return series(16,i=>{
    const r=by*4+(i>>2),c=bx*4+i%4;
    return {r,c,live:r<5&&c<7,offset:1+(packed?7*r+c:15*r+2*c),dst:5*c+r};
  });
}
export default function(fig){
  exhibit(fig,347,(c,w,h,[i],[block,layout])=>{
    const grid=tail(+block>>1,+block&1,layout==='packed'),a=grid[i],m=w/2;
    label(c,'Program lanes   ·   input offsets',m,17);
    const g=Math.min(49,(w-40)/4);
    grid.forEach((a,j)=>{
      const x=m+(j%4-1.5)*g,y=53+(j>>2)*34;
      tag(c,a.live?a.offset:'×',x,y,g-4,j===i?'two':a.live?'one':'ink-3',28);
    });
    label(c,'Underlying storage   ·   5 × 15',m,204);
    const d=Math.min((w-20)/15,20);
    for(let j=0;j<75;j++){
      const active=grid.some(x=>x.live&&x.offset===j),chosen=a.live&&a.offset===j;
      tile(c,m+(j%15-7.5)*d,227+Math.floor(j/15)*15,d-2,12,chosen?'two':active?'one':'ink-3',chosen?.98:active?.72:.14);
    }
    label(c,'Lane '+i+'    ('+a.r+', '+a.c+')   '+(a.live?'→   output '+a.dst:'masked'),m,324,'ink-strong');
    return grid.filter(v=>v.live).length+' live lanes. '+(a.live?'Address '+a.offset+'. Reference <b>'+(1+a.r*15+2*a.c)+'</b>.':'No load and no store. Validity comes from logical coordinates.');
  },{format:[String],action:(j,[i])=>setRange(fig,0,(i+1)%16)});
}
