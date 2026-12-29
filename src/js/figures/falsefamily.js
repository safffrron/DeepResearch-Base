import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, tile, pin } from '../explore.js';
import { stream } from './pairbench.js';

export function decisions(u, q, bh) {
  const p=[0,0,...u].sort((a,b)=>a-b);
  let r=0;
  p.forEach((v,i)=>{if(v<=q*(bh?i+1:1)/10)r=i+1;});
  return {p,r,v:r-2,fdp:(r-2)/r};
}
export function cases(shared, bh, q) {
  const rng=stream(641);
  return series(10000,()=>{
    const u=series(8,()=>rng());
    return decisions(shared?u.fill(u[0]):u,q,bh);
  });
}

export default function(fig){
  let key, data, stats;
  exhibit(fig,300,(c,w,h,[page],[dep,rule,level])=>{
    const next=dep+rule+level;
    if(key!==next){
      data=cases(dep==='shared',rule==='bh',+level);
      stats=[data.filter(a=>a.v).length/100,data.reduce((s,a)=>s+a.fdp,0)/100];key=next;
    }
    const start=(page-1)*100, step=Math.min((w-12)/10,48);
    label(c,'Each strip is a family of ten tests',w/2,15);
    data.slice(start,start+100).forEach(({r,v},i)=>{
      const x=w/2+(i%10-5)*step, y=35+21*Math.floor(i/10);
      if(v) tile(c,x,y-3,step-2,19,'four',.11);
      for(let k=0;k<10;k++)tile(c,x+1+k*(step-4)/10,y,(step-4)/10-.45,13,k<2?'one':k<r?'four':'ink-3',k<r?1:.24,1);
    });
    label(c,'Real',w*.16,262,'one');label(c,'False',w*.5,262,'four');label(c,'Kept null',w*.83,262,'ink-2');
    const n=data.slice(start,start+100).filter(a=>a.v).length;
    label(c,n+' of these 100 have a false call',w/2,284);
    return 'Over 10,000 families, estimated <b>FWER ' + num(stats[0],2) + '%</b> and <b>FDR ' + num(stats[1],2) + '%</b>. ' +
      (dep==='shared'?'One small null p-value brings all eight along.':'The eight null p-values vary independently.');
  });
}
