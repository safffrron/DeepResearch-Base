import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, series, tile, handle, setRange, ruleLine } from '../explore.js';
import { bell } from '../waves.js';

export const randomStream = start => () => ((start=(Math.imul(start,1664525)+1013904223)>>>0)+.5)/4294967296;
export function acf(values, h, centre=mean(values)) {
  let p=0,q=0;
  values.forEach((v,i)=>{
    q+=(v-centre)**2;
    if(i>=h)p+=(v-centre)*(values[i-h]-centre);
  });
  return p/q;
}
export function field(seed,shared) {
  const rng=randomStream(seed), sign=()=>rng()<.5?-2:2;
  return series(64,()=>{
    const u=sign();
    return series(128,()=>bell(rng)+(shared?u:sign()));
  });
}

export default function(fig){
  let seed=309;
  const drag=handle(fig);
  exhibit(fig,320,(c,w,h,[row,t,lag],[mode])=>{
    const shared=mode==='row',grid=field(seed,shared),path=grid[row-1];
    const dx=(w-34)/128, x=i=>17+i*dx, dy=3.15, y=i=>53+dy*i;
    label(c,'Time runs across · 64 paths',w/2,14);
    grid.forEach((a,i)=>a.forEach((v,j)=>tile(c,x(j),y(i),dx+.2,dy+.05,v>0?'one':'two',Math.min(.93,.15+.2*Math.abs(v)),0)));
    for(const i of [row-1,row])ruleLine(c,[x(0),y(i)],[x(128),y(i)],'ink-strong',1.6);
    for(const j of [t-1,t-1+lag])ruleLine(c,[x(j+.5),y(0)-6],[x(j+.5),y(64)+6],'ink-strong',1.3,true);
    drag(c,[x(t-.5),36],'one',u=>setRange(fig,1,Math.round((u-17)/dx+.5)));
    const cross=mean(grid.map(a=>a[t-1]*a[t-1+lag]));
    label(c,'Across paths · product '+num(cross),w/2,279);
    label(c,'Along row · correlation '+num(acf(path,lag)),w/2,301);
    return 'At lag '+lag+' the population covariance is <b>'+(shared?4:0)+'</b> and correlation '+(shared?'0.80':'0')+
      '. The selected path has mean '+num(mean(path))+'. With centre zero its sample correlation is '+num(acf(path,lag,0))+
      '. After subtracting its own mean it is <b>'+num(acf(path,lag))+'</b>.';
  },{action(){seed+=271;}});
}
