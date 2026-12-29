import { label, series, pin, ruleLine, curve, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { power } from '../letters.js';
export function schedule(n,a) {
  let missed=1,visits=0;
  for(let t=1;t<=n;t++){
    const p=.5/t**a;
    missed*=1-p;visits+=p;
  }
  return {missed,visits,last:.5/n**a};
}
export default function(fig) {
  const drag = handle(fig);
  // One uniform per shop samples a first-visit time by inverse survival.
  let shops = series(64, Math.random);
  const history = new Map(['0','1','2'].map(a=>[a,series(17,k=>schedule(2**k,+a).missed)]));
  exhibit(fig,283,(c,w,h,[k],[a])=>{
    const n=2**k,s=schedule(n,+a);
    const X = j=>23+(w-46)*j/16, Y = p=>146-108*p;
    const survival = history.get(a);
    label(c,'Chance the new press is still untried',w/2,16);
    for (const p of [0,.5,1]) ruleLine(c,[X(0),Y(p)],[X(16),Y(p)],'panel-2',1.5);
    for(const [name,v] of history) curve(c,v.map((p,j)=>[X(j),Y(p)]),name===a?'two':'ink-3',name===a?2.4:1);
    for(const i of [0,4,8,12,16]) label(c,'2^'+i,X(i),166);
    drag(c,[X(k),Y(s.missed)],'two',x=>setRange(fig,0,16*(x-23)/(w-46)));
    const d = Math.min(14,(w-8)/16);
    shops.forEach((u,i)=>pin(c,w/2+(i%16-7.5)*d,198+14*Math.floor(i/16),u<survival[k]?'two':'three',d*.38));
    const count = shops.filter(u=>u<s.missed).length;
    label(c,count+' of 64 shops still waiting',w/2,262,'two');
    return count+' of 64 still waiting. Exact probability <b>'+pct(s.missed)+'</b>, tried '+pct(1-s.missed)+'. Expected visits from the exploration coin alone <b>'+num(s.visits,3)+'</b>. Last-step chance '+num(100*s.last,6)+'%.';
  },{action:()=>{shops=series(64,Math.random);},format:[power]});
}
