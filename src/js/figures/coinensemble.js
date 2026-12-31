import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,series,ruleLine,curve,pin,handle,setRange} from '../explore.js';

export function ensemble(p,f){
  const meanFactor=1+(2*p-1)*f;
  const binomial=q=>{
    let x=(1-q)**100;
    return series(101,k=>{
      if(k)x*=(101-k)/k*q/(1-q);
      return x;
    });
  };
  return {paths:binomial(p),mass:binomial(p*(1+f)/meanFactor),avg:meanFactor**100,
    geom:Math.exp(100*(p*Math.log1p(f)+(1-p)*Math.log1p(-f)))};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,265,(c,w,h,[k],[P,F])=>{
    const {paths,mass,avg,geom}=ensemble(+P/100,+F/100);
    const x=i=>18+(w-36)*i/100;
    for(const [i,a] of [paths,mass].entries()){
      const ink=i?'two':'one',base=i?175:43;
      const pts=a.map((p,j)=>[x(j),base+(i?1:-1)*p*710+(i?-50:50)]);
      const tail=a.slice(k).reduce((s,t)=>s+t,0);
      label(c,(i?'Wealth   ':'Paths   ')+num(100*tail,3)+'%',w/2,i?223:13,ink,14);
      c.globalAlpha=.36;curve(c,pts,ink,2);c.globalAlpha=1;
      curve(c,pts.slice(k),ink,3);
      pin(c,...pts[k],ink,3.8);
    }
    ruleLine(c,[x(k),27],[x(k),201],'ink-2',1,true);
    ruleLine(c,[18,109],[w-18,109]);
    drag(c,[x(k),109],'three',v=>setRange(fig,0,100*(v-18)/(w-36)));
    label(c,'At least '+k+' heads in 100',w/2,249);
    return 'Mean multiplier <b>'+num(avg,3)+'</b>. Geometric mean <b>'+num(geom,3)+'</b>. The highlighted tails include '+k+' heads.';
  });
}
