import {exhibit,centred} from '../waymarks.js';
import {stroke,spot} from '../press.js';
// An offline state machine. The only state is the list below.
export function actions(which) {
  const receipt=which==='retry',stale=which==='stale';
  const rows=[['Request','One copy of sign 17'],['Read card','Revision 8, left'],['Validate','Scope and revision OK']];
  if(stale)rows.push(['Change','Revision 9, right'],['Compare','Revision mismatch'],['Stop','Ask for a fresh decision']);
  else{
    rows.push(['Commit','Save one copy, key K']);
    if(receipt)rows.push(['Timeout','Outcome unknown'],['Look up K','Found one copy']);
    rows.push(['Return','Receipt for one copy']);
  }
  return rows;
}
export default function(fig) {
  let step=0,last='';
  exhibit(fig,294,(c,w,h,[],[mode])=>{
    if(last!==mode){last=mode;step=0;}
    const rows=actions(mode),y=i=>24+i*40;
    step=Math.min(step,rows.length-1);
    stroke(c,[14,y(0)],[14,y(rows.length-1)],'ink-3');
    rows.forEach(([a,b],i)=>{
      const ink=i===step?'two':i<step?'one':'ink-3';
      spot(c,14,y(i),ink,i===step?6:3);
      centred(c,a,58,y(i),ink,11);
      centred(c,b,(w+98)/2,y(i),i<=step?'ink-2':'ink-3',w<300?10:12);
    });
    const count=+(step>=3&&mode!=='stale');
    return 'Step <b>'+(step+1)+' of '+rows.length+'</b>. Copies in the simulated store <b>'+count+'</b>. '+(mode==='retry'&&step===4?'The client cannot yet tell.':rows[step][1]+'.');
  },{action:i=>{step=i===0?step+1:0;}});
}
