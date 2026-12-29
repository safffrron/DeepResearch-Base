import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, pin, tile, ruleLine, series } from '../explore.js';
import { randomStream } from './pathmean.js';

export function table(x,y,m) {
  const rows=new Uint16Array(m),cols=new Uint16Array(m),cells=new Uint16Array(m*m),n=x.length;
  for(let i=0;i<n;i++){
    rows[x[i]]++;cols[y[i]]++;cells[x[i]*m+y[i]]++;
  }
  let info=0;
  cells.forEach((count,k)=>{
    if(count)info+=count/n*Math.log2(count*n/(rows[Math.floor(k/m)]*cols[k%m]));
  });
  return {info,cells,rows,cols};
}
export function repeat(seed,n,m,linked) {
  const rng=randomStream(seed), perm=randomStream(seed+497);
  const x=[],y=[];
  for(let i=0;i<n;i++){
    const a=rng(),b=rng();
    x.push(Math.floor(a*m));
    y.push(Math.floor((linked?(Math.floor(a*2)+(2*b)%1)/2:b)*m));
  }
  const obs=table(x,y,m);
  const draws=series(199,()=>{
    const shuffled=y.slice();
    for(let j=n-1;j>0;j--){
      const k=Math.floor(perm()*(j+1));
      [shuffled[j],shuffled[k]]=[shuffled[k],shuffled[j]];
    }
    return table(x,shuffled,m);
  });
  const above=draws.filter(d=>d.info>=obs.info-1e-12).length;
  return {obs,draws,above,p:(1+above)/200};
}

export default function(fig) {
  let seed=816;
  exhibit(fig,w=>w<410?472:326,(c,w,h,[power,n],[mode])=>{
    const m=2**power,{obs,draws,p,above}=repeat(seed,n,m,mode==='link');
    const tall=w<410,d=Math.min(tall?138:182,(tall?w-30:w/2-36)),step=d/m;
    const plot=(a,cx,y,s)=>{
      label(c,s,cx,y-15);
      const max=Math.max(...obs.cells,...draws[0].cells);
      a.cells.forEach((v,k)=>{
        const x=cx-d/2+(k%m)*step,t=y+Math.floor(k/m)*step;
        tile(c,x,t,step*.94,step*.94,'one',v?.22+.72*Math.sqrt(v/max):.055,1.5);
        if(step>23&&v)label(c,v,x+.47*step,t+.47*step,'ink-strong',11);
      });
    };
    const at=Math.min(153,w/4);
    if(tall){
      const side=w/2;
      plot(obs,side,31,'Observed');
      plot(draws[0],side,207,'Shuffled Y');
    }else{
      plot(obs,w/2-at,36,'Observed');plot(draws[0],w/2+at,36,'Shuffled Y');
    }
    const vals=draws.map(a=>a.info),lo=Math.min(obs.info,...vals),hi=Math.max(obs.info,...vals);
    const x=v=>20+(w-40)*(hi>lo?(v-lo)/(hi-lo):.5);
    label(c,'199 shuffles · observed in amber',w/2,h-89);
    vals.forEach((v,i)=>pin(c,x(v),h-62+i%7*5,'one',1.7));
    ruleLine(c,[x(obs.info),h-73],[x(obs.info),h-22],'two',2.5);
    label(c,num(lo,2),24,h-12);label(c,num(hi,2),w-24,h-12);
    return m+' × '+m+' cells, '+obs.cells.filter(Boolean).length+' occupied. Estimate <b>'+num(obs.info,3)+' bits</b> · shuffle mean '+num(mean(vals),3)+
      '. '+above+' at least as large, p = <b>'+num(p,3)+'</b>. True information '+(mode==='link'?'1 bit.':'0 bits.');
  },{format:[v=>String(2**v)],action(i){seed=i?816:seed+175;}});
}
