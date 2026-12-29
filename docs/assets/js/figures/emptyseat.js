import { num } from '../kit.js';
import { exhibit,mean } from '../waymarks.js';
import { label, series, tile, pin, ruleLine } from '../explore.js';
import { fillTable } from '../structure.js';

export function recommend(method,seed=412) {
  const stream=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)+.5)/4294967296;
  const init=stream(123),split=stream(seed);
  const u=series(10,i=>i*.58),v=series(12,i=>i*.51);
  const R=u.map(t=>v.map(a=>1.6*Math.cos(t-a)+.15*(init()-.5)));
  const order=series(120,i=>({i,key:split()})).sort((a,b)=>a.key-b.key).map(p=>p.i);
  const random=new Set(order.slice(0,24)),cold=seed===412?[8,9]:[...new Set(order.map(k=>Math.floor(k/12)))].slice(0,2);
  const status=R.map((row,i)=>row.map((r,j)=>{
    if(method==='cold')return cold.includes(i)?'test':'train';
    if(method==='expose'&&r<0&&split()<.9)return 'hidden';
    return random.has(i*12+j)?'test':'train';
  }));
  const model=fillTable(R,status.map(r=>r.map(k=>k==='train')),2,.12,45,stream(235),{first:.12});
  const cells=status.flatMap((row,i)=>row.map((s,j)=>({s,i,j,trueScore:3+R[i][j],pred:3+model.at(i,j)})));
  const error=s=>{const rows=cells.filter(q=>q.s===s);return rows.length?Math.sqrt(mean(rows.map(a=>(a.pred-a.trueScore)**2))):null;};
  return {cells,test:error('test'),hidden:error('hidden')};
}
export default function(fig) {
  let seed=412;
  exhibit(fig,326,(c,w,h,[row,col],[mode,view])=>{
    const q=recommend(mode,seed),step=Math.min((w-34)/12,32),x=j=>w/2+(j-5.5)*step,y=i=>43+22*i;
    label(c,'12 films × 10 viewers',w/2,15);
    q.cells.forEach(({s,i,j,trueScore,pred})=>{
      const err=pred-trueScore,ink=view==='mask'?({train:'one',test:'two',hidden:'ink-3'})[s]:err>0?'four':'three';
      const selected=i===row-1&&j===col-1;
      if(selected)tile(c,x(j)-step/2,y(i)-11,step,22,'ink-strong',.95);
      tile(c,x(j)-step/2+2,y(i)-9,step-4,18,ink,view==='mask'?(s==='hidden'?.23:.73):Math.min(1,.16+Math.abs(err)/2));
      if(selected)pin(c,x(j),y(i),'paper',3);
    });
    ruleLine(c,[x(col-1),255],[x(col-1),264],'ink-strong',2);
    label(c,view==='mask'?'Train · held out · unseen':'Too high · too low',w/2,279);
    label(c,'Viewer '+row+' · film '+col,w/2,303);
    const p=q.cells[(row-1)*12+col-1];
    return p.s+' cell, true '+num(p.trueScore)+' versus predicted '+num(p.pred)+'. '+
      ['test','hidden'].map((k,i)=>q[k]===null?'':(i?'Unexposed':'Held out')+' ('+q.cells.filter(a=>a.s===k).length+') RMSE <b>'+num(q[k],3)+'</b>.').join(' ');
  },{action(i){seed=i?412:seed+315;}});
}
