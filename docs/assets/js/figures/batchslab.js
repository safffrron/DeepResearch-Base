import {exhibit} from '../waymarks.js';
import {label,series,ruleLine,setRange,tile} from '../explore.js';

export function mat(b,r,c,packed=false){
  const A=[1,2,3,4,5,6,-1,-1,7,8,9,10,11,12];
  const B=[1,0,0,1,1,1,-2,2,0,0,2,1,0];
  const terms=series(3,k=>[b*(packed?6:8)+3*r+k,b*(packed?6:7)+2*k+c]);
  return {A,B,terms,dst:b*6+r*2+c,sum:terms.reduce((s,[i,j])=>s+A[i]*B[j],0)};
}
export default function(fig){
  exhibit(fig,311,(c,w,h,[z],[layout])=>{
    const b=z>>2,r=z>>1&1,col=z&1;
    const {A,B,terms,dst,sum}=mat(b,r,col,layout==='packed');
    const m=w/2,g=Math.min(32,(w-12)/14),X=i=>m+(i-6.5)*g;
    for(const [j,list] of [A,B].entries()){
      label(c,j?'B   ·   batch stride 7':'A   ·   batch stride 8',m,j?212:15);
      list.forEach((v,i)=>{
        const on=terms.some(t=>t[j]===i),ink=v<0?'four':on?j?'two':'one':'ink-3';
        tile(c,X(i)-g*.46,38+123*j,g*.92,30,ink,on?.28:.09);
        label(c,v,X(i),53+123*j,ink,10);
      });
    }
    terms.forEach(([a,b],i)=>{
      ruleLine(c,[X(a),70],[X(b),158],A[a]<0||B[b]<0?'four':'one',1.3);
    });
    label(c,'Batch '+b+'   ·   row '+r+'   ·   column '+col,m,237);
    label(c,terms.map(([i,j])=>'('+A[i]+' × '+B[j]+')').join(' + '),m,261,'ink-strong');
    label(c,'C['+dst+'] = '+sum,m,287,'three',15);
    return 'A offsets '+terms.map(t=>t[0]).join(', ')+'. B offsets '+terms.map(t=>t[1]).join(', ')+'. '+(mat(b,r,col).sum===sum?'Matches the reference.':'<b>Reference '+mat(b,r,col).sum+'.</b> Wrong input addresses.');
  },{format:[String],action:(i,[n])=>setRange(fig,0,(n+1)%8)});
}
