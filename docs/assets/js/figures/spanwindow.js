import { tile, ruleLine, pin, handle, tag } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
import { path, pct } from '../press.js';
import { span, pairs, power } from '../efficient.js';
export default function(fig){
  const drag=handle(fig, 'Move the source token');
  let fraction=.65,redraw;
  exhibit(fig,321,(c,w,h,[a,b,l])=>{
    const n=2**a,k=2**b,p=pairs(n,k),r=span(n,k,l);
    const left=22, right=w-22, reach=d=>right-(right-left)*(span(n,k,d)-1)/(n-1);
    const y=d=>41+161*d/l;
    centred(c,'Output at the final token',w/2,14);
    for(let d=1;d<=l;d++){
      const ink=d===1?'one':'two';
      const height=(y(d)-y(d-1))*.74;
      tile(c,reach(d),y(d)-height,Math.max(1,right-reach(d)),height,ink,.52,1);
      ruleLine(c,[reach(d-1),y(d-1)],[reach(d),y(d)],ink,2);
    }
    pin(c,right,y(0),'one',4);
    const x=left+fraction*(right-left), position=1+Math.round(fraction*(n-1)), hops=Math.ceil((n-position)/(k-1));
    ruleLine(c,[x,34],[x,218],'ink-2',1,true);
    drag(c,[x,219],'ink-strong',u=>{fraction=Math.max(0,Math.min(1,(u-left)/(right-left)));redraw();});
    centred(c,'1',left,239);centred(c,String(n),right,239);
    centred(c,'Token '+position+'    ·    '+hops+' hops needed',w/2,263,'ink-strong');
    tag(c,hops>l?'Outside this stack':'Path exists',w/2,294,162,hops>l?'two':'three');
    return 'Token '+position+' needs '+hops+' hops. One layer reaches '+Math.min(n,k)+' positions, the stack '+r+' of '+n+'. <b>'+p.toLocaleString('en-US')+'</b> query–key pairs per head per layer, '+pct(p/pairs(n,n))+' of full causal attention. At least '+Math.ceil((n-1)/(k-1))+' layers for a path across this sequence.';
  },{format:[power,power,String],prepare:(_,refresh)=>{redraw=refresh;},
    action:(i,[a])=>{
      const delta=Math.max(1,Math.round(2**a/20))/(2**a-1);
      fraction=Math.max(0,Math.min(1,[0,fraction-delta,fraction+delta,1][i]));
    }});
}
