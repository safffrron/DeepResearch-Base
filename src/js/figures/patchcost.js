import { color,num } from '../kit.js';
import { centred,exhibit } from '../waymarks.js';
import { bar } from '../press.js';
export function budget(side,f,p,d) {
  const n=(side/(f*p))**2, dense=12*n*d*d, pairs=2*n*n*d;
  return {n,dense,pairs};
}
export default function(fig) {
  exhibit(fig,265,(c,w,h,[k,j],[down,patch])=>{
    const s=2**k,d=2**j,f=Number(down),p=Number(patch), {n,dense,pairs}=budget(s,f,p,d);
    [s,s/f,s/f/p].forEach((m,i)=>{
      const x=w*(i+.5)/3,r=Math.min(w*.13,55),cells=Math.min(24,m),step=2*r/cells;
      centred(c,['Pixels','Latents','Tokens'][i],x,13);
      for(let u=0;u<cells;u++)for(let v=0;v<cells;v++){
        c.fillStyle=color(['ink-3','one','two'][i]);
        c.fillRect(x-r+step*u,79-r+step*v,step*.8,step*.8);
      }
      centred(c,m+' × '+m,x,151,'ink-2',w<340?10:12);
    });
    const frac=dense/(dense+pairs);
    bar(c,w,194,'Dense',frac,num(dense/1e9,2)+' G','one');
    bar(c,w,231,'Pairs',1-frac,num(pairs/1e9,2)+' G','two');
    return '<b>'+n.toLocaleString('en-US')+' tokens</b>. One block takes about <b>'+num((dense+pairs)/1e9,2)+' billion</b> multiply–accumulates. Pair operations take '+num(100*(1-frac),1)+'%.';
  },{format:[k=>String(2**k),k=>String(2**k)]});
}
