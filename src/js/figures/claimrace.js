import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,setRange} from '../explore.js';

// The naive transactions insert separate reward rows keyed by attempt.
// Under serializable isolation this is one possible choice of victim and timing.
export function history(level,failed){
  const unique=level==='key',serial=level==='serial',rows=[];
  function add(a,b,n,why){rows.push({a,b,n,why});}
  add('Read ∅','Read ∅',0,'Both look up order 47. Neither sees a committed award.');
  add(unique?'Claim 47':'Insert a','Open',0,'A stages its award. Nothing is committed.');
  add('Open',unique?'Wait on 47':'Insert b',0,unique?'The unique index makes B wait for A.':'Different attempt IDs permit two tentative rows.');
  add(failed?'Abort':'Commit',unique?'Wait on 47':'Open',failed?0:1,failed?'A rolls back before commit.':'A commits ten points but the acknowledgement is lost.');
  const n=failed||unique||serial?1:2;
  add(failed?'Rolled back':'No ACK',failed?'Commit':unique?'No claim':serial?'Abort':'Commit',n,
    failed?'B can commit the one award.':unique?'B receives no row from RETURNING and awards nothing.':serial?'B gets a serialization failure in this schedule.':'B commits a second award based on its earlier read.');
  add('Redeliver',serial&&!failed?'Retry all':'Finished',n,'A fresh transaction can now see order 47.');
  add('Skip','Skip',n,'No further award is needed. Skipping now cannot undo a duplicate.');
  return rows;
}
export default function(fig){
  exhibit(fig,355,(c,w,h,[k],[level,finish])=>{
    const rows=history(level,finish==='before'),m=w/2;
    label(c,'Worker A',w*.26,16,'one');
    label(c,'Worker B',w*.74,16,'two');
    for(const j of [0,1]){
      const x=w*(j?.74:.26);
      for(let i=0;i<6;i++)ruleLine(c,[x,58+i*34],[x,66+i*34],'ink-3',1);
      rows.forEach((r,i)=>{
        const msg=j?r.b:r.a;
        const ink=i>=k?'ink-3':msg==='Abort'||(j&&i===4&&r.n===2)?'four':j?'two':'one';
        tag(c,i<k?msg:'·',x,45+i*34,Math.min(142,w*.43),ink,26);
      });
    }
    const {n,why}=rows[k-1];
    label(c,'Committed award ledger',m,282);
    for(let i=0;i<2;i++)tag(c,i<n?'47   +10':'—',m+(i-.5)*102,316,94,i<n?i?'four':'three':'ink-3');
    return why+' Total <b>'+n*10+' points</b>.';
  },{format:[String],action:(i,[k])=>setRange(fig,0,[Math.min(k+1,7),1,7][i])});
}
