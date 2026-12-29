// Exhibit the same two triangular solves with one or two right-hand sides.
import { exhibit } from '../waymarks.js';
import { label, pin, ruleLine, tag, tile } from '../explore.js';

export const L=[[1,0,0],[3,1,0],[0,2,1]], U=[[1,2,1],[0,2,-2],[0,0,5]];
const input=[[2,12,2],[1,3,5]];
export function replay(b) {
  const rows=[...b], log=[[...b]];
  for (const i of [0,1,2,2,1,0]) {
    const forward=log.length<=3, row=(forward?L:U)[i];
    for(let j=0;j<3;j++) if(forward?j<i:j>i)rows[i]-=row[j]*rows[j];
    rows[i]/=row[i];
    log.push([...rows]);
  }
  return log;
}
export default function(fig) {
  let step=0;
  exhibit(fig,273,(c,w,h,_,[count])=>{
    const forward=step<=3, matrix=forward?L:U, i=forward?step-1:6-step;
    const d=Math.min(54,(w-18)/6), start=w/2-2.8*d;
    label(c,step===0?'Choose the right sides':forward?'Forward through L':'Backward through U',w/2,16,'ink-strong',15);
    label(c,forward?'L':'U',start+1.5*d,53,'ink-2',14);
    for(let r=0;r<3;r++){
      const y=89+r*41;
      matrix[r].forEach((v,j)=>{
        const x=start+(j+.5)*d;
        tile(c,x-d*.45,y-17,d*.9,34,r===i?'one':'ink-3',r===i ? .18 : .07);
        label(c,String(v),x,y,r===i?'one':v?'ink-strong':'ink-3',15);
      });
      if(i===r) pin(c,start-4,y,'one',3);
    }
    ruleLine(c,[start+3.25*d,64],[start+3.25*d,189]);
    input.slice(0,+count).forEach((b,j)=>{
      const x=start+(4.05+j*1.1)*d, state=replay(b)[step];
      label(c,'Run '+(j+1),x,53);
      state.forEach((v,r)=>{
        const known=forward?r<=i:r>=i;
        tag(c,String(v),x,89+r*41,d*.95,r===i?'two':known?'three':'ink-2',34);
      });
    });
    const states=input.slice(0,+count).map(b=>replay(b)[step].join(', '));
    label(c,['Ready','Copy row 1','Subtract 3 times row 1','Subtract 2 times row 2','Divide row 3 by 5','Solve row 2','Solve row 1'][step],w/2,219,'ink-strong',14);
    label(c,'Step '+step+' of 6    ·    one factorisation',w/2,249);
    const btn=fig.querySelectorAll('.button');
    btn[0].disabled=step===6;btn[1].disabled=step===0;
    return (step===0?'Right sides':step===3?'Intermediate columns':step===6?'Solutions':'Current columns')+
      ' <b>('+states.join(') and (')+')</b>. '+(step===3?'Keep these columns. Now solve the upper triangle from the bottom.':'Each row operation acts on every active column.');
  },{action:i=>{step=i===2?0:Math.max(0,Math.min(6,step+(i===0?1:-1)));}});
}
