import { num } from '../kit.js';
import { centred, exhibit } from '../waymarks.js';
import { spot, stroke } from '../press.js';
export const houses=[1,3,4,8,9];
export const cost=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length;
export function witness(a,b) {
  const f=[0];
  for (let i=0;i<10;i++) {
    const flux=a.filter(x=>x<=i).length-b.filter(x=>x<=i).length;
    f.push(f[i]-Math.sign(flux));
  }
  return f;
}
export default function(fig) {
  exhibit(fig,275,(c,w,h,[i],[plan])=>{
    const x=t=>13+(w-26)*t/10, b=[0,2,i,6,10].sort((u,v)=>u-v);
    const to=plan==='sort'?b:b.slice().reverse();
    centred(c,'Five loaves',w/2,10);
    centred(c,'Five houses',w/2,142);
    for(let k=0;k<=10;k++){
      centred(c,String(k),x(k),32,'ink-3',11);
      for(const y of [48,119]) stroke(c,[x(k),y-5],[x(k),y+5]);
    }
    houses.forEach((u,j)=>{
      stroke(c,[x(u),48],[x(to[j]),119],j%2?'one':'two',1.6);
      spot(c,x(u),48,'one',5);spot(c,x(to[j]),119,'two',5);
    });
    const f=witness(houses,b),mid=(Math.max(...f)+Math.min(...f))/2, y=t=>220-8*(t-mid);
    for(let k=0;k<10;k++) stroke(c,[x(k),y(f[k])],[x(k+1),y(f[k+1])],'one',2);
    for(let k=0;k<=10;k++) spot(c,x(k),y(f[k]),'one',3);
    centred(c,'A critic with slope at most one',w/2,168);
    return 'Chosen cost <b>'+num(cost(houses,to))+'</b> per loaf. Sorted cost <b>'+num(cost(houses,b))+'</b>. Difference of mean critic scores <b>'+num(houses.reduce((s,u,k)=>s+f[u]-f[b[k]],0)/5)+'</b>.';
  });
}
