import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,tag,ruleLine,pin,setRange,tile} from '../explore.js';

export function cards(d) {
  return series(32,i=>i<8?0:i<8+d?3:1+i%2);
}
export default function(fig){
  exhibit(fig,265,(c,w,h,[d])=>{
    const p=(12+d/2)/32, dx=Math.min(62,w/8), start=w/2-4*dx;
    label(c,'32 hours   ·   24 with a hit',w/2,16);
    cards(d).forEach((a,i)=>{
      const x=start+i%8*dx,y=38+Math.floor(i/8)*38;
      tile(c,x+2,y,dx-4,28,a?'one':'ink-3',a?.12:.06);
      ruleLine(c,[x+dx/2,y+3],[x+dx/2,y+25]);
      for(let k=0;k<2;k++)if(a&(1<<k))pin(c,x+dx*(.25+.5*k),y+14,k?'two':'one',3.6);
    });
    label(c,'First only   '+(12-d/2)+'       Both   '+d+'       Last only   '+(12-d/2),w/2,207);
    tag(c,'First half   '+(32*p)+' / 32',w/2,240,155,'one');
    return 'Given a hit in the first half, the second has a hit with probability <b>'+num(d/(32*p),3)+'</b>. Without that information it is '+num(p,3)+'.';
  },{action:i=>setRange(fig,0,[0,8,24][i])});
}
