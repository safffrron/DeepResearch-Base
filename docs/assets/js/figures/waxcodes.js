import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { bar, spot, stroke } from '../press.js';

export const points = [-.94,-.92,-.85,-.78,-.67,-.54,-.52,.05,.07,.12,.37,.82];
export const closest = (v,cs) => cs.reduce((k,z,i)=>Math.abs(z-v)<Math.abs(cs[k]-v)?i:k,0);
export function quantise(values,cs) {
  const k=values.map(z=>closest(z,cs)), bins=cs.map((_,j)=>values.filter((v,i)=>k[i]===j));
  const rate=bins.reduce((s,b)=>s+(b.length?b.length/values.length*Math.log2(values.length/b.length):0),0);
  return {k,bins,rate,error:values.reduce((s,v,i)=>s+(v-cs[k[i]])**2,0)/values.length};
}
export default function(fig) {
  let cs=[-.8,-.25,.19];
  exhibit(fig,259,(c,w,h,[at])=>{
    const codes=[cs[0],cs[1],cs[2],at/100],x=t=>14+(w-28)*(t+1)/2;
    const {k,bins,rate,error}=quantise(points,codes);
    centred(c,'Encoder outputs',w/2,10);
    stroke(c,[x(-1),37],[x(1),37]);
    points.forEach((t,i)=>{
      const ink=['one','two','three','four'][k[i]];
      const y=37+(i%3-1)*7;
      stroke(c,[x(t),y],[x(codes[k[i]]),99],ink);spot(c,x(t),y,ink);
    });
    codes.forEach((t,i)=>{
      const ink=['one','two','three','four'][i];
      spot(c,x(t),99,ink,5);centred(c,String(i+1),x(t),i===3?130:115,ink);
      bar(c,w,155+i*28,'Code '+(i+1),bins[i].length/points.length,String(bins[i].length),ink);
    });
    return 'Mean squared distance <b>'+num(error,4)+'</b>. Entropy <b>'+num(rate,3)+'</b> bits. Perplexity <b>'+num(2**rate,2)+'</b> out of four.';
  },{format:[v=>num(v/100)],action:(i,[v])=>{
    if(i===1){cs=[-.8,-.25,.19];return;}
    const {bins}=quantise(points,[...cs.slice(0,3),v/100]);
    for(let j=0;j<3;j++) if(bins[j].length) cs[j]=bins[j].reduce((a,b)=>a+b)/bins[j].length;
  }});
}
