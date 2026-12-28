import { num } from '../kit.js';
import { centred,exhibit } from '../waymarks.js';
import { scaled,plot,bar,pct,spot } from '../press.js';
import { pdf } from '../diffusion.js';
export function combine(x,sigma){
  const p=1/(1+Math.exp(-2*x/sigma**2));
  const plus=-(x-1)/sigma**2, minus=-(x+1)/sigma**2;
  return {p,plus,minus,score:p*plus+(1-p)*minus};
}
export default function(fig) {
  exhibit(fig,255,(c,w,h,[u,v])=>{
    const x=u/100,s=v/100,{p,plus,minus,score}=combine(x,s);
    const lim=Math.max(2,Math.ceil(Math.max(Math.abs(plus),Math.abs(minus))));
    const z=t=>w/2+(w-60)*t/(2*lim);
    const {trace}=plot(c,w,h-105,[-3,3,0,.5/(s*Math.sqrt(2*Math.PI))+.13],'−3','3');
    trace(t=>.5*pdf(t,-1,s*s),'two');trace(t=>.5*pdf(t,1,s*s),'one');
    bar(c,w,167,'Right',p,pct(p));
    for(const [val,ink,dy] of [[minus,'two',0],[plus,'one',0],[score,'ink-strong',15]]) spot(c,z(val),199+dy,ink,4);
    centred(c,'−'+lim,14,206);centred(c,String(lim),w-14,206);
    centred(c,'Two targets and their average',w/2,240);
    return 'At the reading '+num(x)+' the two targets are <b>'+num(minus)+'</b> and <b>'+num(plus)+'</b>. Their weighted mean is the noisy score <b>'+num(score,3)+'</b>.';
  },{format:[scaled,scaled]});
}
