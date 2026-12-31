import {exhibit} from '../waymarks.js';
import {label,series,tag} from '../explore.js';

export function restart(workers,local,stable){
  const first=local?workers*3:12;
  return series(12,j=>{
    const id=first+j,rank=j%workers,slot=Math.floor(j/workers);
    const token=stable?id:rank*3+slot;
    const before=stable?id:(id%4)*3+Math.floor((id-12)/4);
    return {id,rank,same:before===token};
  });
}
export default function(fig){
  exhibit(fig,333,(c,w,h,[],[n,where,rng])=>{
    const m=w/2,rows=restart(+n,where==='local',rng==='global'),gap=Math.min(40,(w-21)/6);
    label(c,'Committed   ·   records 0 through 11',m,15);
    for(let i=0;i<12;i++)tag(c,i,m+(i%6-2.5)*gap,48+28*(i>=6?1:0),gap-3,'ink-2',23);
    label(c,'After restart   ·   one global update',m,117);
    rows.forEach(({id,rank,same},j)=>{
      const x=m+(Math.floor(j/n)-(12/n-1)/2)*gap,y=156+31*rank;
      const ink=id<12?'four':same?'three':'two';
      tag(c,id,x,y,gap-3,ink,25);
    });
    label(c,'One row per worker',m,300);
    return 'Repeated IDs <b>'+rows.filter(v=>v.id<12).length+'</b>. '+rows.filter(v=>v.id>=12&&!v.same).length+' new records use a different random-stream coordinate.';
  });
}
