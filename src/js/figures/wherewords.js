import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,pointTo,tile} from '../explore.js';

export function paths(kind){
  return {reg:['One thread','Register file',0],spill:['One thread','Local address',1],
          share:['One block','Shared array',0],grid:['Device threads','Global address',1],
          const:['Device readers','Constant cache',1]}[kind];
}
export default function(fig){
  exhibit(fig,314,(c,w,h,[],[kind,cache])=>{
    const [scope,where,back]=paths(kind),m=w/2,miss=cache==='miss'&&back;
    label(c,'Who can name this word?',m,15);
    const g=Math.min(32,(w-42)/8);
    for(let i=0;i<8;i++){
      const on=kind==='reg'||kind==='spill'?i===1:kind==='share'?i<4:true;
      tile(c,m+(i-4)*g,42,g-3,24,on?'one':'ink-3',on?.9:.15);
      if(i===3)ruleLine(c,[m-1,32],[m-1,75],'ink-strong',2);
    }
    label(c,scope,m,87,'one');pointTo(c,[m,106],[m,134],'one');
    tag(c,where,m,152,153,'one');
    if(back){
      pointTo(c,[m,172],[m,195],'two');
      label(c,miss?'Miss in this model':'Cache serves the load',m,211,'two');
      if(miss)pointTo(c,[m,228],[m,255],'two');
      tag(c,miss?'Device memory':'Backing unchanged',m,277,168,miss?'two':'ink-3');
    }else label(c,'On-chip storage',m,223,'three');
    return '<b>'+scope+'</b>. '+(kind==='spill'?'A spill keeps a private address even if the load reaches device memory.':back?'Changing a cache hit to a miss changes the trip, not permission to access the object.':'The cache switch does not relocate this allocation.');
  });
}
