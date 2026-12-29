import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, series } from '../explore.js';
import { randomStream } from './pathmean.js';

// Every generation starts with equal weights. The weighted example represents
// a sequence of likelihoods where a single propagated particle fits best.
export function ancestry(seed,rule,n=16) {
  const rng=randomStream(seed),first=series(n,i=>i),parents=[first],roots=[first];
  for(let t=1;t<=10;t++){
    const a=series(n,i=>{
      if(rule==='skip')return i;
      const z=rng();
      return rule==='flat'?Math.floor(n*z):z<.5?0:1+Math.floor(2*(z-.5)*(n-1));
    }).sort((x,y)=>x-y);
    parents.push(a);roots.push(a.map(i=>roots[t-1][i]));
  }
  return {parents,roots};
}
export default function(fig) {
  let seed=400;
  exhibit(fig,334,(c,w,h,[t,selected],[rule])=>{
    const {parents,roots}=ancestry(seed,rule),count=new Set(roots[t]).size;
    const x=i=>14+(w-28)*i/10,y=i=>48+15*i;
    label(c,'Trace one survivor back to the start',w/2,17,'ink-2',w<300?11:12);
    for(let k=0;k<=t;k++){
      if(k)parents[k].forEach((j,i)=>ruleLine(c,[x(k-1),y(j)],[x(k),y(i)],'ink-3',1));
      roots[k].forEach((r,i)=>pin(c,x(k),y(i),['one','two','three','four'][r%4],2.8));
    }
    let j=selected-1;
    for(let k=t;k>=0;k--){
      if(k)ruleLine(c,[x(k),y(j)],[x(k-1),y(parents[k][j])],'ink-strong',2.5);
      pin(c,x(k),y(j),'ink-strong',4);j=parents[k][j];
    }
    for(let k=0;k<=10;k+=2)label(c,k,x(k),295);
    label(c,'Resampling opportunities',w/2,317);
    const ess=rule==='focus'&&t>0?1/(.25+.25/15):16;
    return 'Before the last decision, ESS '+num(ess,2)+'. Now ESS <b>16</b>. Particle '+selected+' descends from #'+(j+1)+
      '. Distinct founders still represented <b>'+count+' of 16</b>.';
  },{action(i){seed=i?400:seed+51;}});
}
