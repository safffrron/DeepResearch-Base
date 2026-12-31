import {exhibit} from '../waymarks.js';
import {label,series,tag,ruleLine,pin,pointTo} from '../explore.js';

import {gcd,numbers,sums} from './partialsums.js';
export function rings(p,q){
  const d=gcd(p,q),m=p+q;
  return series(d,r=>series(m/d,k=>(r+k*q)%m));
}
export default function(fig){
  let t=0;
  exhibit(fig,308,(c,w,h,[],[pair,mode])=>{
    const [p,q]=pair.split(' ').map(Number),cycles=rings(p,q),extra=mode==='extra';
    const N=p+q-cycles.length-1+(+extra), S=sums(p,q,N);
    const edges=[];
    cycles.forEach((a,i)=>{
      const cx=w*(i+.5)/cycles.length, r=cycles.length===1?80:Math.min(w*.18,55);
      const pos=j=>[cx+r*Math.sin(2*Math.PI*j/a.length),102-r*Math.cos(2*Math.PI*j/a.length)];
      a.forEach((k,j)=>{
        const l=a[(j+1)%a.length],A=pos(j),B=pos(j+1),ink=l>k?'three':'two';
        if(k>N||l>N)return;
        const len=Math.hypot(B[0]-A[0],B[1]-A[1]),mid=u=>A.map((x,i)=>x+(B[i]-x)*u/len);
        pointTo(c,mid(13),mid(len-13),ink,1.7);
        edges.push([k,l,A,B]);
      });
      a.forEach((k,j)=>{
        const [x,y]=pos(j);
        tag(c,String(k),x,y,24,k>N?'ink-3':'one',23);
        if(k>N)ruleLine(c,[x-10,y+10],[x+10,y-10],'four',2);
      });
    });
    const [i,j,A,B]=edges[t%edges.length];
    pin(c,A[0],A[1]+14,'one',3);pin(c,B[0],B[1]+14,'one',3);
    label(c,'s('+i+')  <  s('+j+')     ·     '+(j>i?'+'+q:'−'+p),w/2,216,j>i?'three':'two',14);
    label(c,S?'Row of '+N+' numbers':'A strict cycle survives',w/2,247,S?'three':'four');
    if(S){
      const row=numbers(S),stride=Math.min(33,(w-6)/N);
      row.forEach((a,k)=>tag(c,String(a),w/2+(k-(N-1)/2)*stride,277,stride-1,k>=Math.min(i,j)&&k<Math.max(i,j)?'three':'ink-3',26));
    }else label(c,'Following it forces s(0) < s(0)',w/2,277);
    return S?'From prefix '+Math.min(i,j)+' to '+Math.max(i,j)+' the sum is <b>'+(j>i?'+1':'−1')+'</b>.':'Length '+N+' fails. The multiples of '+cycles.length+' still form a complete cycle.';
  },{action:i=>{t=i?0:t+1}});
}
