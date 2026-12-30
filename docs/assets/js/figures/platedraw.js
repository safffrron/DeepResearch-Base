import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { sum } from '../letters.js';
import { series, label, tile, tag, ruleLine, pin } from '../explore.js';

export function enumerate(K,q){
  const leaves=series(2**K,i=>{
    const path=series(K,j=>(i>>(K-j-1))&1);
    const n=sum(path), p=q**n*(1-q)**(K-n), z=((K-n)*.4/(1-q)+n*.1/q)/K;
    return {path,n,p,z};
  });
  const expectation=f=>sum(leaves.map(x=>x.p*f(x)));
  return {leaves,evidence:expectation(a=>a.z),bound:expectation(a=>Math.log(a.z)),
    wrong:expectation(a=>Number(a.z<.405))};
}

export default function(fig){
  let pick=0;
  exhibit(fig,290,(c,w,h,[],[k,mode])=>{
    const K=+k,q=+mode, r=enumerate(K,q),i=pick%r.leaves.length,a=r.leaves[i];
    const x=(j,n)=>w*(j+.5)/2**n, y=n=>20+136*n/K;
    for(let n=1;n<=K;n++)for(let j=0;j<2**n;j++){
      const selected=j===(i>>(K-n));
      ruleLine(c,[x(j>>1,n-1),y(n-1)],[x(j,n),y(n)],selected?'two':'ink-3',selected?2.8:1);
    }
    pin(c,w/2,y(0),'ink-strong',4);
    for(let n=1;n<=K;n++)for(let j=0;j<2**n;j++){
      const u=x(j,n),v=y(n),ink=j%2?'two':'one';
      tile(c,u-6.5,v-9,13,18,'panel');
      label(c,j%2?'B':'A',u,v,ink,11);
      if(n===K)pin(c,u,v+18,r.leaves[j].z<.405?'four':'three',3.6);
    }
    label(c,a.path.map(x=>x?'B':'A').join('  ')+'  ·  probability '+a.p.toPrecision(3),w/2,199,'ink-strong');
    tag(c,'One log estimate   '+num(Math.log(a.z),4),w/2,228,202,a.z<.405?'four':'three');
    label(c,'Mean log  '+num(r.bound,5),w*.27,267,'one',11);
    label(c,'Truth  '+num(Math.log(.5),5),w*.76,267,'ink-2',11);
    return K+' draws · Mean likelihood <b>'+num(r.evidence,3)+'</b> · Chance of ranking 0.405 above the better model <b>'+num(100*r.wrong,3)+'%</b>. Selected path estimate '+num(a.z,4)+'.';
  },{action:i=>{pick=i===0?pick+1:i===1?1:0;}});
}
