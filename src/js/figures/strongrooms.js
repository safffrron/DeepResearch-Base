import {exhibit} from '../waymarks.js';
import {label,tag,pointTo,setRange} from '../explore.js';

const names='ABCDEF';
export function passes(link){
  const edges=[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3]];
  if(link!=='none')edges.push([1,3]);
  if(link==='back')edges.push([4,2]);
  function dfs(order,rev){
    const seen=new Set(),close=[],groups=[],snapshots=[];
    const visit=(v,g,stack)=>{
      if(seen.has(v))return;
      seen.add(v);g.push(v);
      for(const [a,b] of edges)if((rev?b:a)===v)visit(rev?a:b,g,stack.concat(v));
      close.push(v);snapshots.push({stack,seen:[...seen]});
    };
    for(const v of order)if(!seen.has(v)){
      const g=[];visit(v,g,[]);groups.push(g);
    }
    return {close,groups,snapshots};
  }
  const first=dfs([0,1,2,3,4,5],false);
  const second=dfs(first.close.slice().reverse(),true);
  return {...first,groups:second.groups,edges};
}

export default function(fig){
  exhibit(fig,328,(c,w,h,[step],[link])=>{
    const {close,snapshots,groups,edges}=passes(link);
    const turn=step>6,end=step===10,done=turn?Math.min(step-7,groups.length):0;
    const closed=close.slice(0,Math.min(6,step));
    const groupOf=v=>groups.slice(0,done).findIndex(g=>g.includes(v));
    const ink=v=>turn?['one','three'][groupOf(v)]||'ink-3':closed.includes(v)?'one':snapshots[step-1]?.stack.includes(v)?'two':'ink-3';
    const m=w/2,g=Math.min(40,(w-36)/6);
    label(c,end?'Schedule the components':turn?'Reversed edges   ·   read left first':'Original edges   ·   last closed goes left',m,15);
    for(let j=0;j<6;j++){
      const v=closed.slice().reverse()[j];
      tag(c,names[v]||'·',m+(j-2.5)*g,50,g-4,v===undefined?'ink-3':ink(v),27);
    }
    if(end){
      for(let j=0;j<groups.length;j++){
        const x=groups.length===1?m:w*(j?.77:.23);
        tag(c,groups[j].map(v=>names[v]).sort().join('  '),x,170,Math.min(124,w*.41),j?'three':'one',66);
      }
      if(link==='one')pointTo(c,[w*.44,170],[w*.56,170],'ink-strong',2);
    }else{
      const pos=[[.09,176],[.35,108],[.35,244],[.65,108],[.65,244],[.91,176]].map(([x,y])=>[x*w,y]);
      for(const [a,b] of edges){
        const [x,y]=pos[turn?b:a],[u,v]=pos[turn?a:b],s=20/Math.hypot(x-u,y-v);
        pointTo(c,[x+(u-x)*s,y+(v-y)*s],[u-(u-x)*s,v-(v-y)*s],Math.floor(a/3)===Math.floor(b/3)?'ink-2':'four',1.6);
      }
      pos.forEach(([x,y],i)=>tag(c,names[i],x,y,32,ink(i),32));
    }
    const gnames=groups.map(g=>g.map(v=>names[v]).sort().join(''));
    const msg=end?(link==='back'?'One indivisible cycle group':link==='none'?'Either component may go first':'ABC must precede DEF'):turn?done?'Collected   '+gnames.slice(0,done).join('   /   '):'Start at the latest finish':step?'Just closed '+names[closed.at(-1)]+'   ·   amber is open':'Start DFS at A';
    label(c,msg,m,299,'ink-strong');
    return end?'Component order <b>'+gnames.join(', ')+'</b>. '+(link==='back'?'All six vertices can reach one another.':'Each triangle still needs an internal resolution.'):turn?'Pass 2. Each new search collects one component. Skip vertices already assigned.':'Pass 1. Finish order <b>'+(closed.map(v=>names[v]).join(' ')||'empty')+'</b>. Follow outgoing edges alphabetically.';
  },{format:[String],action:(i,[s])=>setRange(fig,0,[Math.min(s+1,10),7,10,0][i])});
}
