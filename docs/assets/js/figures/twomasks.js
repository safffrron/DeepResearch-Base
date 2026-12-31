import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pointTo, tile, tag, ruleLine } from '../explore.js';
export function batch(mode='right',lambda=.8){
  const following=[1,mode==='reset'?1:3,2,0],current=[1,1,1,2],reward=[0,0,0,1];
  const boot=[1,Number(mode!=='end'),1,0],link=[1,Number(mode==='join'),1,0];
  const td=current.map((v,i)=>reward[i]+.9*boot[i]*following[i]-v);
  const adv=[];
  for(let i=3;i>=0;i--)adv[i]=td[i]+.9*lambda*link[i]*(adv[i+1]??0);
  return {td,adv,boot,link,following};
}
export default function(fig){
  exhibit(fig,294,(c,w,h,[l],[mode])=>{
    const a=batch(mode,l/10),X=i=>(i+.5)*w/4;
    label(c,'Time limit',w/4,13,'one');label(c,'Terminal',w*.75,13,'two');
    ruleLine(c,[w/2,24],[w/2,272],'ink-3',1,true);
    for(let i=0;i<4;i++){
      const x=X(i),ink=i<2?'one':'two';
      tag(c,'V '+[1,1,1,2][i],x,46,Math.min(60,w/4-6),ink);
      label(c,'r '+(i===3?1:0),x,80);
      label(c,a.boot[i]?'→ '+a.following[i]:'stop',x,105,ink);
      label(c,'δ',x,136,'ink-3');
      label(c,num(a.td[i],2),x,155);
      if(a.link[i])pointTo(c,[X(i+1)-4,186],[x+4,186],i===1?'four':'three',2);
      label(c,'A'+(i+1),x,213,'ink-3');
      tile(c,x-w/8+3,228,w/4-6,27,ink,.13);
      label(c,num(a.adv[i],3),x,242,ink,11);
    }
    label(c,'Advantages flow backwards',w/2,278);
    return 'λ '+num(l/10,1)+' · Bootstrap mask ['+a.boot.join(' ')+'] · Trace mask ['+a.link.join(' ')+'] · First advantage <b>'+num(a.adv[0],4)+'</b>.';
  },{format:[l=>num(l/10,1)]});
}
