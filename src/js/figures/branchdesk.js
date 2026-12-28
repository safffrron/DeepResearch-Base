import {exhibit,centred} from '../waymarks.js';
import {spot,stroke,pct} from '../press.js';
import {percent} from '../letters.js';
export function branches(p,width) {
  const leaves=[p*.51,p*.49,(1-p)*.98,(1-p)*.02];
  const kept=leaves.map((_,i)=>width===2||((i<2)===(p>=.5)));
  const best=leaves.indexOf(Math.max(...leaves));
  const winner=leaves.findIndex((v,i)=>kept[i]&&v===Math.max(...leaves.filter((_,j)=>kept[j])));
  return {leaves,kept,best,winner};
}
export default function(fig) {
  exhibit(fig,228,(c,w,h,[t],[b])=>{
    const p=t/100,{leaves,kept,best,winner}=branches(p,+b);
    for(let i=0;i<4;i++){
      const x=w*(i+.5)/4,z=i<2?w/4:3*w/4;
      const ink=kept[i]?'one':'ink-3';
      stroke(c,[w/2,24],[z,82],ink,1.7,!kept[i]);
      stroke(c,[z,82],[x,162],ink,1.7,!kept[i]);
      spot(c,x,162,i===winner?'two':ink,i===winner?7:4);
      centred(c,'ABCD'[i],x,183);
      centred(c,pct(leaves[i]),x,203,i===winner?'two':'ink-2');
    }
    spot(c,w/2,24,'ink-2',5);
    for(let i=0;i<2;i++){
      spot(c,(i+.5)*w/2,82,kept[2*i]?'one':'ink-3',5);
      centred(c,pct(i?1-p:p),(i+.5)*w/2+(i?1:-1)*29,61);
    }
    return 'Returned <b>'+'ABCD'[winner]+'</b> with mass '+pct(leaves[winner])+'. Most probable complete reply <b>'+'ABCD'[best]+'</b>. '+(winner===best?'Found it.':'Lost it at the first step.');
  },{format:[percent]});
}
