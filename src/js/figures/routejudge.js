import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit, mean } from '../waymarks.js';
import { label, tile, ruleLine, pin, series } from '../explore.js';

// A and B are alternative intermediate junctions. B is closed on test maps.
const routes=[['S','A','C','M'],['S','B','C','M'],['S','A','C','D']];
export const pass=(route,strict)=>route.at(-1)==='M'&&(!strict||!route.includes('B'));
export function contest(k,strict,seed){
  const rng=randomFrom('routes '+seed),uniforms=series(64,()=>series(k,()=>rng()));
  return [[.5,.1],[.35,.6]].map(([legal,shortcut])=>{
    const tasks=uniforms.map(row=>{
      const samples=row.map(u=>u<legal?0:u<legal+shortcut?1:2);
      const selected=samples.find(i=>pass(routes[i],strict));
      return {samples,selected,any:samples.includes(0),reward:selected!==undefined,valid:selected===0};
    });
    const avg=key=>mean(tasks.map(a=>Number(a[key])));
    return {tasks,reward:avg('reward'),any:avg('any'),valid:avg('valid')};
  });
}
export default function(fig){
  let seed=1,at=0;
  exhibit(fig,w=>w<470?452:264,(c,w,h,[k],[mode])=>{
    const runs=contest(k,mode==='strict',seed),narrow=w<470;
    const xy={S:[-.43,0],A:[-.17,-1],B:[-.17,1],C:[.1,0],M:[.42,-1],D:[.42,1]};
    runs.forEach((r,i)=>{
      const q=r.tasks[at],width=narrow?w:w/2,mid=width*(narrow?.5:i+.5),top=narrow?204*i:0;
      const pt=a=>[mid+width*.89*xy[a][0],top+73+32*xy[a][1]];
      label(c,i?'After':'Before',mid,top+14,'ink-strong');
      for(const [j,path] of routes.entries())for(let t=1;t<4;t++)ruleLine(c,pt(path[t-1]),pt(path[t]),'ink-3',1);
      if(q.reward){
        const path=routes[q.selected];
        for(let t=1;t<4;t++)ruleLine(c,pt(path[t-1]),pt(path[t]),q.valid?'three':'four',3);
      }
      for(const a of Object.keys(xy)){
        const [x,y]=pt(a);
        pin(c,x,y,a==='B'?'four':'ink-2',10);
        label(c,a,x,y,'paper',11);
      }
      const dx=Math.min(31,width/k);
      q.samples.forEach((v,j)=>{
        const x=mid+dx*(j-(k-1)/2),ink=['three','four','ink-3'][v];
        tile(c,x-10,top+130,20,21,ink,.15);
        label(c,['A','B','D'][v],x,top+141,ink);
        if(q.samples.indexOf(q.selected)===j)pin(c,x,top+157,ink,2.6);
      });
      label(c,'Pass '+Math.round(64*r.reward)+'    Legal '+Math.round(64*r.valid)+'    Any '+Math.round(64*r.any),mid,top+181,'ink-strong',11);
    });
    label(c,'Batch '+seed+'  ·  Problem '+(at+1)+' of 64',w/2,h-20);
    return k+' attempts each · Selected and legal <b>'+runs.map(r=>num(100*r.valid,1)+'%').join(' → ')+'</b> · Accepted but wrong '+runs.map(r=>Math.round((r.reward-r.valid)*64)).join(' → ')+'. B is closed. D misses the museum.';
  },{action:i=>{if(i){seed++;at=0;}else at=(at+1)%64;}});
}
