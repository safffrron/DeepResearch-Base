import { tile, pin } from '../explore.js';
import { num } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';
import { pct } from '../press.js';
export function shares(m,n,mode) {
  const win=mode==='sequence' ? .5 : m/(m+n);
  return {win,each:win/m,other:(1-win)/n};
}
export default function(fig) {
  exhibit(fig,351,(c,w,h,[m,n],[mode])=>{
    const {win,each,other}=shares(m,n,mode);
    const side = Math.min(16,(w-18)/16), max = Math.max(each,other);
    for(const [j,nTokens,weight,total,ink] of [[0,m,each,win,'one'],[1,n,other,1-win,'two']]){
      const y = 14 + j*166, radius = side*.42*Math.sqrt(weight/max);
      centred(c,(j?'−1   Loser':'＋1   Winner')+'   ·   '+pct(total)+' of weight',w/2,y,ink,13);
      for(let i=0;i<nTokens;i++){
        const x = w/2+(i%16-7.5)*side, top = y+26+Math.floor(i/16)*15;
        tile(c,x-side*.45,top-7,side*.9,14,ink,.1);
        pin(c,x,top,ink,radius);
      }
      centred(c,num(weight,5)+' per token',w/2,y+151);
    }
    return 'Winner total '+pct(win)+', loser '+pct(1-win)+'. A single winning token has <b>'+num(each/other,3)+'×</b> the absolute weight of a losing token. Actual gradients also depend on the model.';
  },{format:[String,String]});
}
