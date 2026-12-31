import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label, ruleLine, tag, handle, setRange, tile} from '../explore.js';

// With equal work tickets the two conditionals get equal mass.
// Left always pays one now. Right consumes a turn, then pays at the dryer.
export function tickets(mode,p){
  const q=mode==='now'?[0,0]:mode==='flat'?[2,2]:[4,0];
  const both=q.map(x=>p*x+1-p);
  const full=q.reduce((s,x)=>s+Math.max(1,x),0)/2;
  return {q,both,full,shared:Math.max(1,(q[0]+q[1])/2),actual:(both[0]+both[1])/2};
}

export default function(fig){
  const drag=handle(fig);
  exhibit(fig,303,(c,w,h,[r],[mode])=>{
    const p=r/100,{q,both,shared,actual,full}=tickets(mode,p);
    const x=w/2,span=w*.23;
    label(c,'Two orders  ·  one code',x,13);
    for(const i of [0,1]){
      const d=i?1:-1,X=x+d*span,ink=i?'two':'one';
      tile(c,X-39,34,78,30,ink,.11);
      for(let j=0;j<5;j++)tile(c,X-28+j*4,41,1+(j+i)%2,16,ink);
      label(c,i?'B':'A',X+12,49,ink,14);
      ruleLine(c,[X,64],[x,87],ink,1.5);
      ruleLine(c,[x,115],[X,141],ink,1.5);
      label(c,i?'Order B':'Order A',X,151,ink);
      for(const k of [0,1]){
        const u=X+(k?1:-1)*span*.49,a=k?p:1-p;
        ruleLine(c,[X,163],[u,187],a?ink:'ink-3',1+4*a,!a);
        tag(c,(k?'Dry ':'Sell ')+(k?q[i]:1),u,200,Math.min(70,span*.92),k?'three':'ink-2',24);
      }
      label(c,'Earn '+num(both[i],2),X,229,ink);
    }
    tag(c,'z   ·   dry '+r+'%',x,101,115,'ink-strong');
    const X=24+(w-48)*p;
    ruleLine(c,[24,257],[w-24,257],'ink-3',2);
    drag(c,[X,257],'three',u=>setRange(fig,0,(u-24)*100/(w-48)));
    label(c,'Sell',24,281);label(c,'Dry',w-24,281);
    return 'Your rule earns <b>'+num(actual,2)+'</b>. Best with one code '+num(shared,2)+'. With the tickets visible '+num(full,2)+'. Irrecoverable loss <b>'+num(full-shared,2)+'</b>.';
  },{format:[x=>x+'%']});
}
