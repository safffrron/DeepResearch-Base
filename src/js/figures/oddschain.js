import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { sigmoid,softplus } from '../letters.js';
import { label, tile, ruleLine, tag, pointTo, pin, handle, setRange } from '../explore.js';

export function compare(n,delta,repeat,shift){
  const third=shift;
  const off=Math.log((1-third)/.8)+Math.log((Math.exp(-1.08*n+delta)+Math.exp(-4.88))/(Math.exp(-n)+Math.exp(-4.4)));
  const w=.08*n-delta+off,l=.12*4+off,m=w-l;
  return {w,l,m,p:sigmoid(m),total:repeat*softplus(-m),grad:-repeat*sigmoid(-m),
    adjusted:w/n-l/4,third};
}
export default function(fig){
  const drag=handle(fig);
  let repeat=1,shift=.2;
  exhibit(fig,292,(c,w,h,[n,k])=>{
    const d=k/10,a=compare(n,d,repeat,shift),dx=Math.min((w-74)/10,44);
    for(const [i,N] of [n,4].entries()){
      const y=32+39*i,ink=i?'two':'one';
      label(c,i?'L':'W',12,y,ink);
      for(let j=0;j<N;j++)tile(c,27+dx*j,y-10,dx-3,20,ink,.5);
      label(c,num(i?a.l:a.w,2),w-20,y,ink,11);
    }
    drag(c,[27+dx*n-2,32],'one',u=>setRange(fig,0,(u-25)/dx));
    const x=v=>w/2+v*(w-32)/2.8;
    ruleLine(c,[x(-1.4),114],[x(1.4),114]);ruleLine(c,[x(0),104],[x(0),124]);
    pin(c,x(a.m),114,'one',5);
    label(c,'Total margin   '+num(a.m,2),w/2,143,'one');
    const left=.19*w,right=.55*w;
    pointTo(c,[left+18,197],[right-18,197],'one');
    label(c,'×'+repeat,(left+right)/2,181);
    for(const [name,u,ink] of [['W',left,'one'],['L',right,'two'],['U',w*.85,'ink-2']])tag(c,name,u,197,33,ink);
    label(c,'Always preferred',.36*w,229,'ink-2',11);
    label(c,'Unpaired',w*.85,229,'ink-2',11);
    tag(c,'Mass on U  '+num(100*a.third,1)+'%',w/2,266,175,'three');
    return n+' winner tokens · Reference log odds change '+num(d,1)+' · Preference probability <b>'+num(a.p,3)+'</b> · Per-token margin '+num(a.adjusted,3)+' · Summed pair loss '+num(a.total,3)+' · Its margin derivative '+num(a.grad,3)+'.';
  },{format:[String,x=>num(x/10,1)],action:i=>{if(i)shift=shift===.2?.8:.2;else repeat=repeat===1?10:1;}});
}
