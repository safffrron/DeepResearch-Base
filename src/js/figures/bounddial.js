import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { softplus, sum } from '../letters.js';
import { series, curve, ruleLine, pin, label, handle, setRange } from '../explore.js';

export const jac=u=>2*(Math.log(2)-u-softplus(-2*u));
const grid=series(601,i=>(i-300)/40),weights=grid.map(v=>Math.exp(-v*v/2));
export function entropy(mu,L){
  const pre=.5*Math.log(2*Math.PI*Math.E);
  return pre+sum(grid.map((v,i)=>weights[i]*jac(mu+v)))/sum(weights)+Math.log(L);
}
export default function(fig){
  const grip=handle(fig);
  exhibit(fig,274,(c,w,h,[k],[mode])=>{
    const mu=k/10,L=mode==='unit'?1:3,H=entropy(mu,L);
    const goal=.5+(mode==='scale'?Math.log(L):0);
    label(c,'Before tanh  ·  N('+num(mu,1)+', 1)',w/2,15);
    const x=v=>14+(w-28)*(v+6)/12,y=v=>w/2+(w-28)*Math.tanh(v)/2;
    curve(c,series(181,i=>[x(i/15-6),90-55*Math.exp(-((i/15-6-mu)**2)/2)]),'one');
    ruleLine(c,[14,90],[w-14,90]);
    for(let j=-12;j<=12;j++){
      const v=mu+j/5;
      ruleLine(c,[x(v),96],[y(v),183],'two',1);
      pin(c,y(v),183,'two',2.5);
    }
    grip(c,[x(mu),35],'one',v=>setRange(fig,0,120*(v-14)/(w-28)-60));
    label(c,'−'+L,15,201);label(c,'+'+L,w-15,201);
    label(c,'Entropy  '+num(H,3)+'   ·   Target  '+num(goal,3),w/2,227);
    label(c,H<goal?'Increase temperature':'Decrease temperature',w/2,255,'ink-strong');
    return 'Mean '+num(mu,1)+' · Gaussian entropy 1.419 · Action entropy <b>'+num(H,4)+'</b> · Temperature gradient H − target = '+num(H-goal,4)+'.';
  },{format:[k=>num(k/10,1)]});
}
