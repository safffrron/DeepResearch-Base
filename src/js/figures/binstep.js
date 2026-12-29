import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, series, tile, handle, setRange, pin } from '../explore.js';

export function gains(groups,l) {
  const g=[-2,-2,-2,2,2,2,2,2],sum=a=>a.reduce((u,v)=>u+v,0);
  const score=a=>sum(a)**2/(l+a.length);
  const gains=series(7,i=>(score(g.slice(0,i+1))+score(g.slice(i+1))-score(g))/2);
  const choices=series(7,i=>i+1).filter(i=>groups.includes(i));
  const best=choices.reduce((a,b)=>gains[a-1]>=gains[b-1]?a:b);
  return {g,gains,best};
}
export const cuts={coarse:[2,4,6],shift:[1,3,5,7],fine:[1,2,3,4,5,6,7]};
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,291,(c,w,h,[k,l],[mode])=>{
    const bins=cuts[mode],a=gains(bins,l),step=(w-30)/8,x=i=>15+step*i;
    label(c,'Sorted gradients · shaded bins',w/2,14);
    let last=0;
    [...bins,8].forEach((d,i)=>{
      tile(c,x(last)+1,33,(d-last)*step-2,44,i%2?'two':'one',.16,6);
      last=d;
    });
    a.g.forEach((v,i)=>label(c,v>0?'+2':'−2',x(i+.5),55,v>0?'two':'one',12));
    for(const t of bins)ruleLine(c,[x(t),30],[x(t),84],'ink-3',1,true);
    ruleLine(c,[x(k),24],[x(k),115],'ink-strong',2);
    drag(c,[x(k),100],'one',u=>setRange(fig,0,Math.round((u-15)/step)));
    label(c,'Raw gain at each cut',w/2,136);
    const y=m=>240-5.3*m;
    ruleLine(c,[x(0),240],[x(8),240]);
    a.gains.forEach((v,i)=>{
      const u=x(i+1);
      if(i)ruleLine(c,[x(i),y(a.gains[i-1])],[u,y(v)]);
      pin(c,u,y(v),bins.includes(i+1)?'three':'four',5);
      if(!bins.includes(i+1))pin(c,u,y(v),'panel',3.1);
      label(c,i+1,u,262,i+1===k?'one':'ink-2');
    });
    pin(c,x(k),y(a.gains[k-1]),'one',2.6);
    return 'Cut '+k+' gives '+num(a.gains[k-1],3)+(bins.includes(k)?' (available).':' (inside a bin).')+
      ' Best available after '+a.best+' gives <b>'+num(a.gains[a.best-1],3)+'</b>. Loss against exact search <b>'+
      num(Math.max(...a.gains)-a.gains[a.best-1],3)+'</b>.';
  },{action(i,[,l],[mode]){setRange(fig,0,i?gains(cuts[mode],l).best:3);}});
}
