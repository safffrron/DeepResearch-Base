import { tile, label } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pow, power, decoder, GiB } from '../scaling.js';
export function allocation(b,t,h){
  return [16*decoder().total,2*16*b*h*t*t,2*16*b*t*1024].map(v=>v/GiB);
}
export default function(fig){
  let save=true;
  exhibit(fig,278,(c,w,h,[b,k,j])=>{
    const a=allocation(b,pow(k),j);
    const total=a[0]+(save?a[1]:0)+a[2], cap=24;
    const step=Math.min(30,(w-12)/12), ink=['one','two','three'];
    label(c,'Inside a 24 GiB budget',w/2,17,'ink-strong',14);
    const sizes=[a[0],save?a[1]:0,a[2]];
    for(let i=0;i<96;i++){
      const x=w/2+(i%12-6)*step,y=41+Math.floor(i/12)*18;
      tile(c,x,y,step-2,16,'panel-2');
      let end=0;
      sizes.forEach((v,j)=>{
        const begin=end; end+=4*v;
        const l=Math.max(i,begin),r=Math.min(i+1,end);
        if(r>l) tile(c,x+(l-i)*(step-2),y,(r-l)*(step-2),16,ink[j],.86,1);
      });
    }
    label(c,num(total,2)+' GiB   ·   '+num(Math.abs(cap-total),2)+(cap>=total?' free':' over'),w/2,205,total>cap?'four':'three',14);
    for(const [i,name] of ['State','Scores','Residual'].entries()){
      label(c,name,w*(i+.5)/3,238,ink[i]);
      label(c,num(sizes[i],2),w*(i+.5)/3,257,ink[i]);
    }
    return 'Selected total <b>'+num(total,3)+' GiB</b>. The explicit attention matrix would be <b>'+num(a[1]/a[0],2)+' times</b> persistent state. Residuals grow linearly with token count.';
  },{action:i=>{save=!!i;},format:[String,power,String]});
}
