import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pin, series, wheel } from '../explore.js';
import { randomStream } from './pathmean.js';

export function estimate(n,visits,q) {
  const low=.8/(1-q),high=.2/q,total=(n-visits)*low+visits*high;
  return {p:visits*high/total,ordinary:visits*high/n,
    ess:total*total/((n-visits)*low**2+visits*high**2),miss:(1-q)**n};
}
export default function(fig) {
  let seed=881,forced=false;
  exhibit(fig,311,(c,w,h,[n],[mode])=>{
    const q=+mode,rng=randomStream(seed);
    const hits=series(n,()=>rng()<q);
    if(forced){ hits.fill(false); hits[0]=true; }
    const count=hits.filter(Boolean).length,{p,ordinary,ess,miss}=estimate(n,count,q);
    const step=Math.min(14,(w-22)/25);
    label(c,forced?'Constructed sample · one visit':'Proposal draws · amber visits B',w/2,14);
    hits.forEach((v,i)=>pin(c,w/2+(i%25-12)*step,39+Math.floor(i/25)*11,v?'two':'ink-3',v?4:2.6));
    for(const [i,v] of [.2,q,p].entries()){
      const u=w*(i+.5)/3;
      wheel(c,u,216,Math.min(44,w*.144),[[v,'two'],[1-v,'one']],.78);
      label(c,num(v*100,1)+'%',u,216,'ink-strong',11);
      label(c,['Target','Proposal','Estimate'][i],u,278);
    }
    return count+' visits. Weight ESS <b>'+num(ess,2)+' / '+n+'</b>. Chance of none '+num(100*miss,2)+
      '%. Ordinary estimate '+num(ordinary,3)+', self-normalised <b>'+num(p,3)+'</b>.';
  },{action(i){forced=i===1;if(!i)seed+=137;if(i===2)seed=881;}});
}
