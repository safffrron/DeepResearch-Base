import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit, mean } from '../waymarks.js';
import { series, label, tile, ruleLine, pin, tag } from '../explore.js';

// A and B are exclusive successes. A dot means equal correctness.
const ledger=['AAAA','AAAA','AAAA','AA.A','AAA.','AA..','A...','....','...B','..BB','BBBB','BBBB'];
export function paired(mode,unit,seed=1){
  const vals=ledger.map((s,i)=>[...s].map((v,j)=>mode!=='all'&&i<3&&(mode==='source'||!j)?null:v==='A'?1:v==='B'?-1:0));
  const keys=vals.map(row=>row.filter(a=>a!==null)).filter(row=>row.length);
  const rows=keys.flat(), groups=unit==='rows'?rows.map(x=>[x]):keys;
  const rand=randomFrom('cluster '+seed);
  const sim=series(2000,()=>mean(series(groups.length,()=>groups[Math.floor(rand()*groups.length)]).flat())).sort((a,b)=>a-b);
  return {vals,units:groups.length,n:rows.length,delta:mean(rows),lo:sim[49],hi:sim[1949],sim};
}
export default function(fig){
  let seed=1;
  exhibit(fig,311,(c,w,h,[],[mode,unit])=>{
    const q=paired(mode,unit,seed),size=Math.min((w-13)/12,40);
    label(c,'One source per column',w/2,13);
    q.vals.forEach((row,i)=>{
      const x=w/2+(i-5.5)*size;
      row.forEach((v,j)=>{
        const y=40+j*18,ink=v==null?'ink-3':v>0?'one':v<0?'two':'ink-2';
        tile(c,x-size*.43,y-8,size*.86,16,ink,v==null?.045:.14);
        label(c,v==null?'×':v>0?'A':v<0?'B':'·',x,y,ink,11);
      });
      if(i<3)ruleLine(c,[x-size*.44,109],[x+size*.44,109],'four',2);
    });
    const X=v=>w/2+v*(w/2-19);
    label(c,'Resampled difference  ·  A minus B',w/2,134,'ink-2',11);
    for(let j=0;j<150;j++){
      const v=q.sim[Math.floor((j+.5)*2000/150)];
      pin(c,X(v),164+4*(j%10),'ink-3',1.6);
    }
    ruleLine(c,[X(0),149],[X(0),230],'four',1,true);
    ruleLine(c,[X(q.lo),215],[X(q.hi),215],'one',3);
    pin(c,X(q.delta),215,'one',5);
    for(const v of [-1,0,1])label(c,String(v),X(v),241,'ink-2',11);
    tag(c,'95% range   '+num(q.lo,2)+' to '+num(q.hi,2),w/2,278,204);
    return 'Batch '+seed+' · '+q.n+' items · '+q.units+' resampling units · A minus B <b>'+num(100*q.delta,2)+' points</b>. '+(unit==='rows'?'Paraphrases sampled separately.':'Whole source families travel together.');
  },{action:()=>{seed++;}});
}
