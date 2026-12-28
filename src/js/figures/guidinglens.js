import { num } from '../kit.js';
import { centred,exhibit,seq } from '../waymarks.js';
import { path,scaled,pct } from '../press.js';
import { pdf } from '../diffusion.js';
export function guide(s,w) {
  const step=12/600;
  const rows=seq(601,i=>{
    const x=-6+i*step,p=pdf(x,1,s*s),q=(p+pdf(x,-1,s*s))/2;
    return [x,q,p,q*(p/q)**w];
  });
  const total=rows.reduce((a,r)=>a+r[3],0);
  rows.forEach(r=>r[3]/=total*step);
  return {rows,avg:rows.reduce((m,[x,,,v])=>m+x*v*step,0),right:rows.reduce((m,[x,,,v])=>m+v*step*(x>0?1:x===0 ? .5 : 0),0)};
}
export default function(fig) {
  exhibit(fig,203,(c,w,h,[sigma,weight])=>{
    const {rows,avg,right}=guide(sigma/100,weight/100),m=Math.max(...rows.flatMap(r=>r.slice(1)));
    for(const [i,ink] of [[1,'ink-3'],[2,'one'],[3,'two']])
      path(c,rows.map(r=>[10+(w-20)*(r[0]+6)/12,171-r[i]*155/m]),ink,i===1?1:2);
    centred(c,'−6',12,187);centred(c,'0',w/2,187);centred(c,'6',w-12,187);
    return 'At this noise level the tilted density has mean <b>'+num(avg,3)+'</b>. About <b>'+pct(right)+'</b> of the mass falls to the right of zero. This is a comparison at one time.';
  },{format:[scaled,scaled]});
}
