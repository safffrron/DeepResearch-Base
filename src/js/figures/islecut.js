import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { eigen, far2, ncut } from '../structure.js';
import { label, ruleLine, pin, handle, setRange, tile } from '../explore.js';

export function graph(height,mode) {
  const pts=[[0,0],[.8,0],[.4,.7],[3.2,0],[4,0],[3.6,.7],[2,height]];
  const nn=pts.map((p,i)=>pts.map((v,j)=>j).filter(j=>j!==i).sort((a,b)=>far2(p,pts[a])-far2(p,pts[b])).slice(0,2));
  const w=pts.map((p,i)=>pts.map((v,j)=>{
    if(i===j)return 0;
    const a=nn[i].includes(j),b=nn[j].includes(i);
    return +(mode==='radius'?far2(p,v)<=1.4**2:mode==='mutual'?a&&b:a||b);
  }));
  const d=w.map(r=>r.reduce((a,b)=>a+b)),ids=d.map((_,i)=>i).filter(i=>d[i]>0);
  const L=ids.map(i=>ids.map(j=>+(i===j)-w[i][j]/Math.sqrt(d[i]*d[j])));
  const values=eigen(L).values.reverse();
  return {pts,w,d,ids,values,cut:ncut(w,d.map((_,i)=>i<3))};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,304,(c,w,h,[u],[mode])=>{
    const q=graph(u/10,mode),x=t=>25+t*(w-50)/4,y=t=>172-t*61;
    label(c,'Edges before normalisation',w/2,14);
    const at=i=>[x(q.pts[i][0]),y(q.pts[i][1])];
    q.w.forEach((r,i)=>r.forEach((a,j)=>{if(a&&i>j)ruleLine(c,at(i),at(j),j<3&&i===6?'four':'ink-2',1.8);}));
    q.d.slice(0,6).forEach((d,i)=>{
      pin(c,...at(i),i<3?'one':'two',10);
      label(c,d,...at(i),'paper',11);
    });
    drag(c,at(6),q.d[6]?'three':'four',(_,v)=>setRange(fig,0,Math.round((172-v)*10/61)));
    label(c,'Bridge degree '+q.d[6],w/2,205,q.d[6]?'three':'four');
    label(c,'Normalised eigenvalues',w/2,233);
    const d=(w-16)/7;
    q.values.forEach((v,i)=>{
      tile(c,9+i*d,250,d-2,29,v<1e-9?'three':'one',.12);
      label(c,num(v,2),8+(i+.5)*d,264,v<1e-9?'three':'ink-2',w<320?10:12);
    });
    return 'Keep <b>'+q.ids.length+' of 7</b> vertices. '+q.values.filter(x=>x<1e-9).length+
      ' connected components after removing isolates. λ₂ = '+num(q.values[1],4)+'. Left triangle versus the rest, normalised cut '+num(q.cut,4)+'.';
  },{format:[u=>num(u/10,1)]});
}
