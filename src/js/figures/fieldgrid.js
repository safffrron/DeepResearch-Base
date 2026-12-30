import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { series, label, curve, ruleLine, pin, handle, setRange } from '../explore.js';
import { end, coeff } from '../diffusion.js';

// Integrate a normal density by the power series for exp(x²/2) times its centred CDF.
export function normalCDF(x){
  if(Math.abs(x)>=8)return Number(x>0);
  let term=x,s=term;
  for(let k=1;k<160;k++){
    term*=x*x/(2*k+1);s+=term;
    if(Math.abs(term)<1e-17)break;
  }
  return .5+Math.exp(-x*x/2)*s/Math.sqrt(2*Math.PI);
}
export function inverse(p,F){
  let l=-8,r=8;
  for(let j=0;j<48;j++){
    const b=(l+r)/2;
    if(F(b)<p)l=b;else r=b;
  }
  return (l+r)/2;
}
export const mixture=(x,p)=>p*normalCDF((x-2)/.35)+(1-p)*normalCDF((x+2)/.35);
const N=512;
export const quantiles=F=>series(N,i=>inverse((i+.5)/N,F));

export function solve(starts,p,calls,method){
  const h=method==='heun'?2:1,steps=calls/h,dt=end/steps;
  const bias=.5*Math.log(p/(1-p)), states=starts.slice();
  const velocities=series(steps+1,k=>{
    const [a,b]=coeff(end*(1-k/steps)),varX=(a*.35)**2+b*b;
    return x=>b/varX*(a*(1-.35**2)*x-2*Math.tanh(2*a*x/varX+bias));
  });
  for(let j=0;j<steps;j++)for(let i=0;i<N;i++){
    const x=states[i],s=velocities[j](x);
    states[i]=x-dt*(h===1?s:(s+velocities[j+1](x-dt*s))/2);
  }
  return states;
}
export function grid(method,coarse){
  const starts=quantiles(normalCDF), truth=quantiles(x=>mixture(x,.5));
  const cases=[.5,.625].flatMap(p=>{
    const own=quantiles(x=>mixture(x,p));
    return [coarse,128].map(calls=>{
      const out=solve(starts,p,calls,method);
      const err=target=>Math.sqrt(mean(out.map((x,i)=>(x-target[i])**2)));
      return {p,calls,out,rms:err(truth),own:err(own),right:mean(out.map(x=>Number(x>0)))};
    });
  });
  return {cases,starts,truth};
}

export default function(fig){
  let key,last;
  const grip=handle(fig);
  exhibit(fig,w=>w<475?574:342,(c,w,h,[j],[method,small])=>{
    if(key!==method+small){key=method+small;last=grid(method,+small);}
    const narrow=w<475, width=narrow?w:w/2;
    last.cases.forEach(({p,calls,out,rms,right},i)=>{
      const top=7+Math.floor(i/(narrow?1:2))*(narrow?130:143);
      const left=narrow?0:(i%2)*width, center=left+width/2;
      const x=k=>left+12+k*(width-24)/(N-1),y=v=>top+60-12*v;
      const ink=p===.5?'one':'two';
      label(c,(p===.5?'Exact':'Biased')+'  ·  '+calls+' calls',center,top+9,ink);
      ruleLine(c,[x(0),y(0)],[x(N-1),y(0)]);
      ruleLine(c,[x(j),top+20],[x(j),top+99],'ink-3',1,true);
      const plot=a=>a.map((v,k)=>[x(k),y(v)]);
      curve(c,plot(last.truth),'ink-3',3.6);curve(c,plot(out),ink,1.9);
      pin(c,x(j),y(out[j]),ink,4);
      label(c,'RMS '+num(rms,3)+'   ·   Right '+num(100*right,1)+'%',center,top+113,'ink-2',11);
    });
    ruleLine(c,[12,h-18],[w-12,h-18]);
    grip(c,[12+(w-24)*j/(N-1),h-18],'one',x=>setRange(fig,0,(x-12)*(N-1)/(w-24)));
    label(c,'Same starting quantile',w/2,h-39,'ink-2',11);
    const q=last.cases;
    return 'Start '+num(last.starts[j],3)+' · Desired endpoint <b>'+num(last.truth[j],3)+'</b>. Exact field, coarse / fine <b>'+q.slice(0,2).map(a=>num(a.out[j],3)).join(' / ')+'</b>. Biased field <b>'+q.slice(2).map(a=>num(a.out[j],3)).join(' / ')+'</b>. Its fine RMS against its own law is '+num(q[3].own,4)+'.';
  },{format:[j=>num(100*(j+.5)/N,2)+'%']});
}
