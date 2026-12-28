import { randomFrom } from '../maze.js';
import { normal } from '../chance.js';
import { exhibit } from '../waymarks.js';
import { plot,path,spot,pct,scaled } from '../press.js';
import { oracle } from '../diffusion.js';
export function walk(seed,width,side,n=500){
  const random=randomFrom('wells'+seed),out=[side*2],dt=.025;
  for(let j=0;j<n;j++){
    const x=out[j];
    out.push(x+dt*oracle(x,0,2,width).score+Math.sqrt(2*dt)*normal(random));
  }
  return out;
}
export default function(fig) {
  let seed=0;
  exhibit(fig,203,(c,w,h,[a],[side])=>{
    const values=walk(seed,a/100,Number(side)),lim=Math.max(4,Math.ceil(Math.max(...values.map(Math.abs))));
    const {x,y}=plot(c,w,h,[0,500,-lim,lim],'Start','500 updates');
    path(c,values.map((v,i)=>[x(i),y(v)]));
    spot(c,x(500),y(values[500]),'two',4);
    const n=values.filter((v,i)=>i&&v*values[i-1]<0).length;
    return 'Crossings of zero <b>'+n+'</b>. On the right after <b>'+pct(values.slice(1).filter(t=>t>0).length/500)+'</b> of the steps. The target puts 50% on each side.';
  },{format:[scaled],action:()=>{seed++;}});
}
