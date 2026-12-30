import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { softmax, sum } from '../letters.js';
import { series, label, tile, ruleLine, tag, pin } from '../explore.js';

const logits=[[4,1,0,0],[3,1,0,0],[0,3,0,1],[0,0,4,0],[4,1,2,0],[3,2,0,0],[2,1,0,0],[0,1,0,4]];
export function dispatch(cap,layout){
  const owners=layout==='block'?[0,0,1,1]:[1,1,0,0];
  const counts=[0,0,0,0],traffic=[[0,0],[0,0]],loads=[0,0], probs=[0,0,0,0];
  const tokens=logits.map((z,i)=>{
    const p=softmax(z),e=z.indexOf(Math.max(...z)),src=i>>2,dst=owners[e];
    p.forEach((v,k)=>probs[k]+=v/8);
    const drop=++counts[e]>cap;
    if(!drop){traffic[src][dst]++;loads[dst]++;}
    return {z,e,src,dst,drop};
  });
  const remote=traffic[0][1]+traffic[1][0];
  return {tokens,counts,owners,traffic,remote,loads,dropped:8-sum(loads),
    balance:4*sum(counts.map((v,i)=>v/8*probs[i]))};
}
export default function(fig){
  let token=4;
  exhibit(fig,335,(c,w,h,[cap],[layout])=>{
    const q=dispatch(cap,layout),a=q.tokens[token];
    const Y=i=>37+i*21+(i>3?12:0);
    label(c,'Source',32,13,'ink-2',11);label(c,'Experts',w-58,13,'ink-2',11);
    q.tokens.forEach(({src,e,dst,drop},i)=>{
      const y=Y(i),v=43+46*e,ink=drop?'four':src===dst?'one':'two';
      if(i===token)tile(c,0,y-9,65,18,ink,.15);
      label(c,(src?'B':'A')+' · '+(i+1),25,y,ink,11);
      ruleLine(c,[51,y],[w-93,v],ink,i===token?2.7:1.25,drop);
      if(drop)pin(c,53,y,'four',3);
    });
    for(let e=0;e<4;e++){
      const y=43+46*e;
      tile(c,w-94,y-17,91,34,q.owners[e]?'two':'one',.1);
      label(c,'E'+e+' on '+'AB'[q.owners[e]],w-48,y-7,'ink-strong',11);
      for(let j=0;j<5;j++){
        const x=w-80+j*16;
        if(j<cap)tile(c,x-6,y+1,12,12,'ink-3',.22);
        if(j<q.counts[e])pin(c,x,y+7,j>=cap?'four':'one',3.6);
      }
    }
    label(c,'Token '+(token+1)+'  ·  logits ['+a.z.join(' ')+']',w/2,224);
    label(c,'E'+a.e+'    '+(a.drop?'dropped':a.src===a.dst?'local':'sent to '+'AB'[a.dst]),w/2,245,a.drop?'four':'ink-strong');
    tag(c,'A → B   '+q.traffic[0][1],w*.25,276,Math.min(125,w*.44));
    tag(c,'B → A   '+q.traffic[1][0],w*.75,276,Math.min(125,w*.44),'two');
    label(c,'Jobs on A / B   '+q.loads.join(' / '),w/2,313);
    return 'Capacity '+cap+' · Requests ['+q.counts.join(', ')+'] · Balance term / α '+num(q.balance,3)+' · Dropped <b>'+q.dropped+'</b> · Dispatch and return <b>'+q.remote*4+' KiB</b>.';
  },{prepare:(canvas,paint)=>{
    canvas.addEventListener('click',e=>{
      const y=e.clientY-canvas.getBoundingClientRect().top;
      if(y>=26&&y<=207){token=Math.max(0,Math.min(7,Math.round((y-37-(y>116?12:0))/21)));paint();}
    });
  },action:i=>{token=(token+(i===0?1:7))%8;}});
}
