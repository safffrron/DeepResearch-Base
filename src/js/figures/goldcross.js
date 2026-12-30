import { exhibit } from '../waymarks.js';
import { series, label, tag, tile, ruleLine } from '../explore.js';

// Verified against the exact shortlist generator by tools/depth/chapter28.mjs.
// One digit per query. Lower four codes are present, upper four inserted.
export const archive0='23282223282822222482232232242222232822222262822522222222246222622222222223222342822222222487221253226862238282222242362222222622682363226862226724882178272221227321322222226222222282832886726222627262222226224222222222262442223282222223422252282226632186822842212287222224222322182233284223287686222622223462244682228622244822226828688623221668152122162822272228863822256242227282222273282221222245242666222828226628252882838226227322322223228623222628822282628226816662828232422862222868682282222276323262226324';
export function test(code,budget){
  const missing=code>4,rank=(code-1)%4;
  const cases=series(4,i=>{
    const slot=missing&&i<2?-1:i%2?0:rank;
    return {slot,ok:slot>=0&&slot<budget};
  });
  return {cases,needBoth:cases[3].ok&&!cases[1].ok&&!cases[2].ok};
}
export function matrix(budget){
  const rows=Array.from(archive0,v=>test(+v,budget));
  const total=series(4,i=>rows.filter(r=>r.cases[i].ok).length);
  const losses=series(4,i=>rows.filter(r=>r.cases[0].ok&&!r.cases[i].ok).length);
  return {rows,total,losses,both:rows.filter(r=>r.needBoth).length};
}
export default function(fig){
  const start=archive0.indexOf('8')+1;
  let j=start;
  exhibit(fig,288,(c,w,h,[b])=>{
    const {rows,total,losses,both}=matrix(b),row=rows[j-1];
    label(c,'Junction '+j+'   ·   '+b+' prompt slots',w/2,12,'ink-strong');
    row.cases.forEach((d,i)=>{
      const dx=Math.min(35,(w/2-14)/4),x=w*(i%2?.75:.25),y=39+98*Math.floor(i/2);
      label(c,['Original','Order first','Insert','Both'][i],x,y,'ink-2',11);
      for(let k=0;k<4;k++){
        const u=x+dx*(k-1.5),gold=d.slot===k;
        tile(c,u-dx*.45,y+15,dx*.9,27,gold?(d.ok?'three':'four'):'ink-3',gold?.25:.12);
        label(c,gold?'G':'·',u,y+28,gold?(d.ok?'three':'four'):'ink-3');
        if(k<b)ruleLine(c,[u-dx*.45,y+48],[u+dx*.45,y+48],'one',2.5);
      }
      label(c,total[i]+'/512  (+'+(total[i]-total[0])+')',x,y+67,'ink-strong',11);
    });
    tag(c,'Need both   '+both,w/2,240,163,'two');
    label(c,'Gold alone   512 / 512',w/2,274,'three',11);
    return 'Query '+j+' · '+(row.needBoth?'Neither change alone succeeds.':row.cases[0].ok?'Already supported.':'One change is sufficient.')+' Combined rescues <b>'+(total[3]-total[0])+'</b> · Regressions <b>'+losses[3]+'</b> · Both required <b>'+both+'</b>.';
  },{action:(i,[b])=>{
    const rows=matrix(b).rows, next=rows.findIndex((_,k)=>{
      const a=rows[(j+k)%rows.length];
      return i===0||(i===1?a.needBoth:!a.cases[0].ok&&!a.needBoth);
    });
    if(next>=0)j=(j+next)%rows.length+1;
  }});
}
