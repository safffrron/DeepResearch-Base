import { num } from '../kit.js';
import { exhibit,mean } from '../waymarks.js';
import { label, pin, series, tile, ruleLine } from '../explore.js';
import { randomStream } from './pathmean.js';

const variance=a=>{const m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1);};
export function chains(seed,n,mode) {
  const paths=series(4,k=>{
    let right=mode==='split'&&k>1;
    const rng=randomStream(seed+1009*k);
    return series(n,()=>{
      const update=rng(),newMode=rng()<.1;
      if(mode==='mix'||(mode==='slow'&&update<.01))right=newMode;
      return (right?2:-2)+rng();
    });
  });
  const means=paths.map(mean),within=mean(paths.map(variance)),between=variance(means);
  const rh=Math.sqrt(1-1/n+between/within);
  const all=paths.flat().sort((a,b)=>a-b);
  return {paths,rh,average:mean(means),tail:all.filter(x=>x>0).length/all.length,upper:all[Math.ceil(.95*all.length)-1]};
}
export default function(fig){
  let seed=2806;
  exhibit(fig,306,(c,w,h,[n],[mode])=>{
    const {paths,rh,average,tail,upper}=chains(seed,n,mode);
    label(c,'Four chains · upper mode in amber',w/2,14);
    paths.forEach((zs,k)=>{
      const y=39+60*k;
      tile(c,12,y,w-71,11,'two',.13);
      tile(c,12,y+33,w-71,11,'one',.13);
      let visits=0;
      zs.forEach((z,j)=>{
        pin(c,14+(w-75)*j/(n-1),y+44-(z+2)*8.8,z>0?'two':'one',1.05);
        if(z>0)visits++;
      });
      label(c,num(100*visits/n,1)+'%',w-30,y+21,'ink-strong',11);
    });
    ruleLine(c,[12,272],[w-59,272]);
    label(c,'step 1',32,288);label(c,'step '+n,w-81,288);
    return 'Classical R̂ '+num(rh,4)+'. Mean <b>'+num(average,3)+'</b> (truth −1.1), upper-mode mass <b>'+num(100*tail,2)+
      '%</b> (truth 10%), 95th percentile <b>'+num(upper,3)+'</b> (truth 2.5).';
  },{action(i){seed=i?2806:seed+759;}});
}
