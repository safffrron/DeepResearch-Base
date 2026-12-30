import { num } from '../kit.js';
import { randomFrom } from '../maze.js';
import { exhibit } from '../waymarks.js';
import { series, label, tag, tile, ruleLine } from '../explore.js';

export function certificate(mode,q,seed){
  // A sample with distinct IDs. The particular ID values do not enter any term.
  const random=randomFrom('prior '+seed), bits=series(100,()=>Number(random()<.5));
  const leak=mode==='leak', n=leak?100:60;
  const term=x=>x===0?0:x*Math.log(2*x);
  const kl=mode==='learn'?n*(term(q)+term(1-q)):0;
  const empirical=leak?0:mode==='learn'?1-q:bits.slice(40).reduce((s,b)=>s+b,0)/n;
  const price=Math.sqrt((kl+Math.log(Math.sqrt(2*n)/.05))/(2*n-1));
  return {bits,n,kl,empirical,price,total:price+empirical};
}

export default function(fig){
  let seed=1;
  const input=fig.querySelector('input');
  exhibit(fig,w=>w<490?390:262,(c,w,h,[p],[mode])=>{
    input.disabled=mode!=='learn';
    const narrow=w<490, cols=narrow?10:20, step=Math.min(30,(w-10)/cols);
    const q=certificate(mode,p/100,seed), leak=mode==='leak';
    const first=leak?'Prior reads all 100 answers':'40 answers set the prior';
    label(c,first,w/2,14,leak?'four':'one');
    const split=28+40/cols*24;
    ruleLine(c,[5,split+5],[w-5,split+5],leak?'four':'ink-3',1,true);
    label(c,leak?'Same 100 answers reused':mode==='learn'?'60 bits may be learned':'60 predictions fixed at zero',w/2,split+20,leak?'four':'ink-strong');
    q.bits.forEach((b,i)=>{
      const u=w/2+(i%cols+.5-cols/2)*step, v=39+Math.floor(i/cols)*24+(i>=40?36:0);
      const ink=leak?'four':i<40?'one':mode==='learn'?'two':b?'four':'three';
      tile(c,u-step/2+1,v-10,step-2,20,ink,i>=40&&mode==='learn'?.08+(p-50)/170:.17);
      label(c,String(b),u,v,ink,12);
    });
    tag(c,(leak?'Invalid':'Upper limit')+'   '+num(q.total,3),w*.26,h-41,Math.min(142,w*.48),leak?'four':'one');
    tag(c,'True risk   0.500',w*.75,h-41,Math.min(142,w*.46),'three');
    label(c,leak?'The prior saw the answers':'Count only the last 60 losses',w/2,h-12);
    return 'Sample '+seed+' · n = '+q.n+' · KL <b>'+num(q.kl,2)+' nats</b> · '+num(q.empirical,3)+' error + '+num(q.price,3)+' penalty = <b>'+num(q.total,3)+'</b>. '+
      (leak?'The independence step fails.': mode==='learn'?'Each amber answer gets '+p+'% posterior mass.':'Red means the fixed rule missed a one.');
  },{format:[p=>p+'%'],action:()=>{seed++;}});
}
