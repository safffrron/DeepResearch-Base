import { color,num } from '../kit.js';
import { boards,board,pct,scaled } from '../press.js';
import { exhibit,centred } from '../waymarks.js';
export function law(tilt,temp,shift) {
  const energies=boards.map(([d,c])=>shift-.7*c-tilt*d);
  const u=energies.map(e=>-e/temp),m=Math.max(...u);
  const logZ=m+Math.log(u.reduce((a,v)=>a+Math.exp(v-m),0));
  return {energies,logZ,p:u.map(v=>Math.exp(v-logZ))};
}
export default function(fig) {
  exhibit(fig,230,(c,w,h,[k,t,b])=>{
    const {energies,logZ,p}=law(k/100,t/100,b);
    centred(c,'Energy',w/2,10);
    energies.forEach((u,i)=>{
      const x=w*(i+.5)/4,r=Math.min(w*.085,28),width=1.2*r;
      centred(c,num(u),x,37,'ink-2');
      board(c,boards[i],x,77,r);
      c.fillStyle=color('panel-2'); c.fillRect(x-width/2,111,width,80);
      c.fillStyle=color(i%2?'one':'two'); c.fillRect(x-width/2,191-80*p[i],width,80*p[i]);
      centred(c,pct(p[i]),x,211,'ink-strong');
    });
    return 'Log partition function <b>'+num(logZ,3)+'</b>. Chance of right <b>'+pct(p[1]+p[3])+'</b>. Change the common offset and watch the probabilities.';
  },{format:[scaled,scaled,String]});
}
