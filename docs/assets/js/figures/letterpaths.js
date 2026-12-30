import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, tile, label, ruleLine, pin } from '../explore.js';
import { sum } from '../letters.js';

const mass={'–':.3,a:.6,b:.1}, alphabet=Object.keys(mass);
export function logadd(a){
  const m=Math.max(...a);
  return m===-Infinity?m:m+Math.log(sum(a.map(v=>Math.exp(v-m))));
}
export function forward(word,T) {
  const z=['–',...[...word].flatMap(s=>[s,'–'])];
  const prev=z.map((s,j)=>[j,...(j?[j-1]:[]),...(j>1&&s!=='–'&&z[j-2]!==s?[j-2]:[])]);
  let row=z.map((_,j)=>j?-Infinity:0);
  const grid=series(T,()=>row=z.map((s,j)=>Math.log(mass[s])+logadd(prev[j].map(i=>row[i]))));
  return {grid,z,prev,logp:logadd(row.slice(-2))};
}
// Exhaustive reference uses the collapse rule directly, without the recurrence.
export function enumerate(word,T){
  const good=[];
  for(let id=0;id<3**T;id++){
    let text='',p=1,trace=[],raw='';
    for(let t=0;t<T;t++){
      const s=alphabet[Math.floor(id/3**t)%3];
      if(s!=='–'&&s!==raw[t-1])text+=s;
      trace.push(2*text.length-(s==='–'?0:1));raw+=s;p*=mass[s];
    }
    if(text===word)good.push({raw,p,trace});
  }
  return {good,total:sum(good.map(q=>q.p))};
}

export default function(fig){
  let index=0;
  exhibit(fig,311,(c,w,h,[T],[word])=>{
    const r=forward(word,T),{good,total}=enumerate(word,T), path=good.length?good[index%good.length]:null;
    const x=t=>42+(w-65)*t/(T-1),y=j=>51+38*j;
    label(c,'Forward mass  ·  '+word,w/2,12);
    for(let t=1;t<T;t++)r.prev.forEach((js,j)=>js.forEach(k=>{
      if(Number.isFinite(r.grid[t-1][k]))ruleLine(c,[x(t-1),y(k)],[x(t),y(j)],'ink-3',.85);
    }));
    path?.trace.forEach((j,t)=>{if(t)ruleLine(c,[x(t-1),y(path.trace[t-1])],[x(t),y(j)],'two',3.4);});
    r.z.forEach((s,j)=>{
      label(c,s,11,y(j),'ink-strong',14);
      r.grid.forEach((a,t)=>{
        const hit=path?.trace[t]===j,p=Math.exp(a[j]);
        const u=x(t),v=y(j), ink=hit?'two':'one', size=Math.min(43,(w-65)/(T-1)-2);
        tile(c,u-size/2,v-12,size,24,'panel');
        tile(c,u-size/2,v-12,size,24,ink,p?.15+.4*Math.sqrt(p):.04);
        label(c,p?num(p,3).replace(/^0/,''):'·',u,v,p?ink:'ink-3',10);
        if(t===T-1&&j>=3)pin(c,u,v+15,'three',2.5);
      });
    });
    if(path){
      path.trace.forEach((j,t)=>label(c,path.raw[t],x(t),242,'two',15));
      label(c,'Path '+(index%good.length+1)+' of '+good.length+'  ·  '+num(path.p,5),w/2,271);
    }else label(c,'No path can finish',w/2,255,'four');
    label(c,good.length+' valid paths out of '+3**T,w/2,296);
    return T+' frames · Direct sum <b>'+num(total,6)+'</b> · Log recurrence <b>'+num(Math.exp(r.logp),6)+'</b> · Loss <b>'+(good.length?num(-r.logp,4):'∞')+'</b>. '+(path?path.raw+' → '+word:'Insert a blank between equal letters.');
  },{action:i=>{index=i?0:index+1;}});
}
