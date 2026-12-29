import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, tile, ruleLine } from '../explore.js';

export function world(kind) {
  const counts=kind==='same'?[2,8]:kind==='reverse'?[8,2]:[5,5];
  return series(20,i=>{
    const x=+(i>=10),y=+(i%10<counts[x]);
    return {x,y,correct:x===y};
  });
}
export default function(fig){
  let visible=0;
  exhibit(fig,298,(c,w,h,_,[mode])=>{
    const a=world(mode),d=Math.min((w-24)/10,38);
    label(c,'Twenty inputs · fixed rule ŷ = x',w/2,16);
    for(const g of [0,1]){
      const y=51+g*109;
      label(c,'x = '+g+' · predicts '+g,w/2,y);
      a.slice(10*g,10*g+10).forEach(({y:v,correct},j)=>{
        const x=w/2+(j-4.5)*d,known=j<visible;
        tile(c,x-d*.42,y+16,d*.84,43,!known?'ink-3':correct?'three':'four',known?.20:.1);
        label(c,known?v:'?',x,y+37,!known?'ink-2':correct?'three':'four',14);
      });
    }
    ruleLine(c,[12,135],[w-12,135]);
    label(c,visible?'Green correct · rose wrong':'All input counts are identical',w/2,258);
    const revealed=a.filter((_,i)=>i%10<visible),hits=revealed.filter(u=>u.correct).length;
    label(c,visible?hits+' correct out of '+revealed.length:'Outcomes concealed',w/2,280,'ink-strong');
    return 'Every world has ten inputs of each kind. '+(visible===10?'Ten positive labels. Accuracy <b>'+num(hits*5,0)+'%</b>.':
      'Inspect two balanced groups of labels or reveal the whole table. The toy examples are ordered by outcome within each group.');
  },{action(i){visible=i===0?Math.min(10,visible+1):i===1?10:0;}});
}
