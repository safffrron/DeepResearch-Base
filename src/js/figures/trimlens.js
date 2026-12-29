import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, pin, tile, wheel } from '../explore.js';

const prop=[1,10,19],base=[4,8,12],effect=[8,2,-1];
export function arm(active,method,shock=0) {
  const n=prop.map(k=>active?k:20-k);
  const wt=n.map((k,i)=>method==='trim'&&i!==1?0:Math.min(20/k,method==='cap'?5:Infinity));
  const total=n.reduce((a,m,i)=>a+m*wt[i],0);
  const part=n.map((m,i)=>m*wt[i]/total);
  const estimate=part.reduce((a,f,i)=>a+f*(base[i]+active*effect[i]),0)+active*shock*wt[0]/total;
  const ess=total**2/n.reduce((a,m,i)=>a+m*wt[i]**2,0);
  return {part,wt,estimate,ess,leverage:wt[0]/total};
}

export default function(fig) {
  exhibit(fig,304,(c,w,h,[shock],[method])=>{
    const ink=['one','three','two'],d=Math.min(14,(w-20)/30),a=arm(1,method,shock),b=arm(0,method,shock);
    label(c,'Who gets a vote?',w/2,14);
    prop.forEach((k,i)=>{
      const x=w*(i+.5)/3;
      label(c,['5%','50%','95%'][i],x,42,ink[i]);
      for(let m=0;m<20;m++){
        const t=m<k,u=x+(m%5-2)*d,y=62+Math.floor(m/5)*d,r=d*.38;
        const active=(t?a:b).wt[i]>0;
        pin(c,u,y,active?ink[i]:'ink-3',r);
        if(!t)pin(c,u,y,'panel',r*.64);
      }
    });
    label(c,'Weighted shares of the three groups',w/2,136,'ink-2',w<310?11:12);
    [a,b].forEach(({part,ess},i)=>{
      const x=w*(.25+.5*i);
      wheel(c,x,204,47,part.map((p,k)=>[p,ink[k]]),.68);
      label(c,num(ess,1),x,200,'ink-strong',14);
      label(c,'ESS',x,216,'ink-2',10);
      label(c,i?'Control':'Treated',x,272);
    });
    label(c,'Weight of rare user  '+num(a.wt[0],0),w/2,292);
    return 'One rare user carries <b>'+num(100*a.leverage,1)+'%</b> of the treated mean. Difference '+
      num(a.estimate)+' − '+num(b.estimate)+' = <b>'+num(a.estimate-b.estimate)+'</b>. '+
      (method==='cap'?'The two weighted groups now have different compositions.':method==='trim'?'Only the middle group remains.':'The three groups receive equal weight in each arm.');
  });
}
