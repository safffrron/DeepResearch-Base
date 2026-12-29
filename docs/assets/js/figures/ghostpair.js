// Keep the basis for diagnosis in both modes. Only the second run uses that
// history to orthogonalise the next vector. Store each basis entry in binary32.
import { exhibit } from '../waymarks.js';
import { tridiagonal } from '../numerics.js';
import { handle, label, pin, ruleLine, series, setRange, tag, tile } from '../explore.js';

const dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
export const diag=series(40,i=>i===39?12:1+i/38);
function unit(x){
  const length=Math.sqrt(dot(x,x));
  return x.map(v=>Math.fround(v/length));
}
export function run(k,clean) {
  const Q=[unit(diag.map(()=>1))],a=[],b=[];
  for(let j=0;j<k;j++){
    const q=Q[j],Aq=q.map((v,i)=>diag[i]*v),d=dot(q,Aq);
    let w=Aq.map((v,i)=>v-d*q[i]-(j?b[j-1]*Q[j-1][i]:0));
    if(clean)for(let step=0;step<2;step++)for(const col of Q){
      const m=dot(col,w);
      w=w.map((v,i)=>v-m*col[i]);
    }
    a.push(d);b.push(Math.sqrt(dot(w,w)));
    if(j+1<k)Q.push(unit(w));
  }
  const gram=Q.map(q=>Q.map(r=>dot(q,r)));
  const drift=Math.max(...gram.flatMap((row,i)=>row.map((s,j)=>i===j?0:Math.abs(s))));
  const values=tridiagonal(a,b).values;
  return {gram,drift,values,copies:values.filter(x=>Math.abs(x-12)<.001).length};
}
export default function(fig){
  const drag=handle(fig);
  const history=[false,true].map(f=>series(26,j=>run(3+j,f)));
  exhibit(fig,w=>w>=506?324:535,(c,w,h,[k],[mode])=>{
    const wide=w>=506,clean=Number(mode),{gram,drift,values,copies}=history[clean][k-3];
    const cx=wide?w/4:w/2,cy=131,D=184,dx=D/k;
    label(c,'Basis overlaps',cx,16,'ink-strong',14);
    for(let i=0;i<k;i++)for(let j=0;j<k;j++){
      const x=cx-D/2+j*dx,y=cy-D/2+i*dx;
      const v=Math.abs(gram[i][j]);
      tile(c,x,y,dx-.65,dx-.65,i===j?'one':'four',i===j ? .85 : .045+.92*Math.max(0,1+Math.log10(v)/6),1);
    }
    label(c,'Worst pair   '+drift.toExponential(2),cx,cy+111,'four',12);
    const ox=wide?w*.75:cx,oy=wide?16:274;
    label(c,'Ritz values near 12',ox,oy,'ink-strong',14);
    const d=wide?w/2:w,left=ox-d/2+23,right=ox+d/2-23,X=n=>left+(n-3)*(right-left)/25;
    ruleLine(c,[left,oy+149],[right,oy+149]);
    for(let n=3;n<=28;n++){
      const m=history[clean][n-3].copies;
      for(let j=0;j<m;j++)pin(c,X(n),oy+138-j*18,j?'four':'three',Math.min((right-left)/61,4.3));
    }
    for(const j of [3,8,13,18,23,28])label(c,String(j),X(j),oy+167,'ink-2',11);
    ruleLine(c,[X(k),oy+27],[X(k),oy+149],'ink-3',1,true);
    drag(c,[X(k),oy+149],'one',x=>setRange(fig,0,3+25*(x-left)/(right-left)));
    label(c,'Lanczos steps',ox,oy+190);
    tag(c,copies+' near 12   ·   '+k+' total',ox,oy+222,175,copies>1?'four':'three');
    return 'Largest two estimates <b>'+values.slice(-2).reverse().map(x=>x.toFixed(6)).join(', ')+'</b>. '+
      (copies>1?'At most one can represent an independent direction here.':'The true diagonal has only one entry at 12.')+
      ' Largest absolute inner product between distinct basis vectors '+drift.toExponential(3)+'.';
  },{action:i=>setRange(fig,0,[4,12,28][i])});
}
