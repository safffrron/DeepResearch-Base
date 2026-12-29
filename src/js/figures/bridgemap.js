import { num } from '../kit.js';
import { exhibit,mean } from '../waymarks.js';
import { label, series, pin, ruleLine } from '../explore.js';
import { affinities, mapper, far2, lloyd } from '../structure.js';
import { bell } from '../waves.js';

const rnd=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)+.5)/4294967296;
export function clouds(){
  const rng=rnd(72);
  return series(45,i=>i<36?[i<18?-2.6+.28*bell(rng):2.6+.28*bell(rng),...series(3,()=>.28*bell(rng))]:
    [(i-40)*.48,...series(3,()=>.07*bell(rng))]);
}
export function embed(scale,seed,omit){
  const base=clouds(),ids=base.map((_,i)=>i).filter(i=>i>=36||!omit||i%4!==omit-1);
  const X=ids.map(i=>base[i]),rng=rnd(418+seed);
  const init=base.map(()=>[.0001*bell(rng),.0001*bell(rng)]);
  const fit=mapper(affinities(X,scale),ids.flatMap(i=>init[i]));
  for(let t=0;t<475;t++)fit.step();
  const Y=ids.map((_,i)=>[fit.Y[2*i],fit.Y[2*i+1]]);
  let best=-1,start;
  for(const p of Y)for(const q of Y){const d=far2(p,q);if(d>best){best=d;start=[p,q];}}
  const group=lloyd(Y,start).a;
  return new Map(ids.map((id,i)=>[id,{x:X[i],y:Y[i],group:group[i]}]));
}
export function agreement(a,b){
  let first=0,second=0,both=0;
  for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
    const u=a[i]===a[j],v=b[i]===b[j];first+=+u;second+=+v;both+=+(u&&v);
  }
  const expected=first*second/(a.length*(a.length-1)/2);
  return (both-expected)/((first+second)/2-expected);
}
export function compare(ref,test){
  const ids=[...test.keys()].filter(i=>ref.has(i));
  const near=(i,k)=>ids.filter(j=>j!==i).sort((a,b)=>far2(test.get(i)[k],test.get(a)[k])-far2(test.get(i)[k],test.get(b)[k])).slice(0,5);
  const neighbours=new Map(ids.map(i=>[i,{before:near(i,'x'),after:near(i,'y')}]));
  const hits=({before,after})=>before.filter(j=>after.includes(j)).length/5;
  const bridge=series(8,j=>neighbours.get(36+j).after.includes(37+j)||neighbours.get(37+j).after.includes(36+j));
  return {ids,neighbours,bridge,recall:mean(ids.map(i=>hits(neighbours.get(i)))),
    ari:agreement(ids.map(i=>ref.get(i).group),ids.map(i=>test.get(i).group))};
}
export default function(fig){
  const ref=embed(8,1,0),cache=new Map([['8/1/0',ref]]);
  exhibit(fig,w=>w<485?442:269,(c,w,h,[seed,point],[size,drop,view])=>{
    const key=[size,seed,drop].join('/');
    if(!cache.has(key))cache.set(key,embed(+size,seed,+drop));
    const test=cache.get(key),s=compare(ref,test),selected=point+35;
    const paint=(map,j)=>{
      const stack=w<485,width=stack?w:w/2,cx=stack?w/2:w*(.25+j/2),cy=stack?108+j*208:129;
      // A rigid rotation gives the long direction the larger canvas dimension.
      const mid=[0,1].map(k=>mean(s.ids.map(i=>map.get(i).y[k])));
      const raw=s.ids.map(i=>map.get(i).y.map((v,k)=>v-mid[k]));
      const theta=.5*Math.atan2(mean(raw.map(([x,y])=>2*x*y)),mean(raw.map(([x,y])=>x*x-y*y)));
      const rotate=([x,y])=>[x*Math.cos(theta)+y*Math.sin(theta),y*Math.cos(theta)-x*Math.sin(theta)];
      const pts=s.ids.map(i=>rotate(map.get(i).y));
      const means=[0,1].map(k=>(Math.min(...pts.map(p=>p[k]))+Math.max(...pts.map(p=>p[k])))/2);
      const factor=Math.min(...pts.flatMap(p=>[(width/2-14)/Math.max(1e-8,Math.abs(p[0]-means[0])),(stack?73:90)/Math.max(1e-8,Math.abs(p[1]-means[1]))]));
      const xy=i=>rotate(map.get(i).y).map((v,k)=>(k?cy:cx)+(v-means[k])*factor);
      label(c,j?'Current map':'Reference map',cx,cy-(stack?92:109));
      if(view==='links'&&j){
        const {before,after}=s.neighbours.get(selected);
        for(const i of new Set([...before,...after])){
          const keep=before.includes(i)&&after.includes(i);
          ruleLine(c,xy(selected),xy(i),keep?'three':before.includes(i)?'four':'two',keep?2.6:1.7,!keep);
        }
      }else series(8,i=>ruleLine(c,xy(36+i),xy(37+i),j&&!s.bridge[i]?'four':'ink-3',1.5,j&&!s.bridge[i]));
      s.ids.forEach(i=>{
        const p=map.get(i);
        pin(c,...xy(i),view==='groups'?(p.group?'one':'two'):i>=36?'two':'one',i>=36?4:3);
      });
      pin(c,...xy(selected),'ink-strong',6);pin(c,...xy(selected),'paper',3);
    };
    paint(ref,0);paint(test,1);
    const a=s.neighbours.get(selected),k=a.before.filter(i=>a.after.includes(i)).length;
    label(c,'Point '+point+' keeps '+k+' of 5 neighbours',w/2,h-14);
    return s.ids.length+' common points. Local recall <b>'+num(s.recall*100,1)+'%</b>. Cluster ARI <b>'+num(s.ari,3)+
      '</b>. Bridge links retained <b>'+s.bridge.filter(Boolean).length+' / 8</b>.';
  });
}
