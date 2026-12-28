import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {stroke,spot} from '../press.js';
const xy=[[.08,.53],[.59,.49],[.31,.13],[.26,.86],[.7,.18],[.89,.44],[.63,.88]];
const edges=[[0,1],[0,2],[0,3],[2,4],[4,5],[3,6],[6,5]];
const target=[.92,.52],dist=xy.map(([x,y])=>Math.hypot(x-target[0],y-target[1]));
const sorted=(i,j)=>dist[i]-dist[j];
export function walkLayer(ef) {
  const seen=new Set([0]),queue=[0],out=[0],path=[];
  while(queue.length){
    const v=queue.sort(sorted).shift();
    if(out.length>=ef&&dist[v]>dist[out.at(-1)])break;
    path.push(v);
    for(const edge of edges){
      if(!edge.includes(v))continue;
      const j=edge[0]+edge[1]-v;
      if(seen.has(j))continue;
      seen.add(j);
      if(out.length<ef||dist[j]<dist[out.at(-1)]){
        queue.push(j);out.push(j);out.sort(sorted);
        if(out.length>ef)out.pop();
      }
    }
  }
  return {seen,path,out};
}
export default function(fig) {
  exhibit(fig,w=>Math.min(w,320)+12,(c,w,h,[ef])=>{
    const {seen,path,out}=walkLayer(ef);
    const r=h-30;
    const at=([x,y])=>[w/2+(x-.5)*r,10+r*y];
    for(const [i,j] of edges)stroke(c,at(xy[i]),at(xy[j]),'ink-3',1.1);
    const [a,b]=at(target);
    stroke(c,at(xy[out[0]]),[a,b],'two',1.6,true);
    spot(c,a,b,'two',4);centred(c,'q',a,b+15,'two');
    xy.forEach((v,i)=>{
      const [x,y]=at(v),ink=path.includes(i)?'one':seen.has(i)?'three':'ink-3';
      spot(c,x,y,ink,out[0]===i?8:5);
      centred(c,'ABCDEFG'[i],x,y-16,ink);
    });
    centred(c,'Expanded '+path.map(i=>'ABCDEFG'[i]).join(' → '),w/2,h-9);
    return 'Returned <b>'+'ABCDEFG'[out[0]]+'</b> at distance '+num(dist[out[0]],3)+'. Scored '+seen.size+' of 7 vertices. '+(out[0]===5?'Found nearest F.':'Missed F.');
  },{format:[String]});
}
