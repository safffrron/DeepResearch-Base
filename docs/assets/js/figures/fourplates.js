import { num } from '../kit.js';
import { exhibit, centred, seq } from '../waymarks.js';
import { boards, board, scaled, h, spread, pct } from '../press.js';

export function after(a,beta) {
  const u=((1-a)/(1+a))**(2/beta);
  return (1-u)/(1+3*u);
}
export function metrics(a) {
  const m=(1+3*a)/4;
  return {bad:(1-a**3)/2, d:3*h((1-a)/2),r:2-h(m)-(1-m)*Math.log2(3)};
}
export default function(fig) {
  exhibit(fig,241,(c,w,h,[value,b])=>{
    const a=value/100, {bad,d,r}=metrics(a);
    centred(c,'Plate given the first design',w/2,12);
    boards.forEach((d,i)=>{
      const x=w*(i+.5)/4;
      board(c,d,x,45,Math.min(23,w/13));
      centred(c,pct(i?(1-a)/4:(1+3*a)/4),x,78,i?'ink-2':'one');
    });
    centred(c,'What comes off the press (%)',w/2,107);
    spread(c,w,142,seq(8,i=>(i<4?1-bad:bad)/4),.25);
    return 'Distortion <b>'+num(d,3)+'</b>, rate <b>'+num(r,3)+'</b>. Weighted cost <b>'+num(d+r*b/100,3)+'</b> bits. Wrong borders <b>'+pct(bad)+'</b>.';
  },{format:[scaled,scaled]});
}
