import {exhibit} from '../waymarks.js';
import {label,tag,tile,pin,pointTo} from '../explore.js';

export const hashes=[[0,0],[0,1],[2,0],[1,2],[1,1]];
export function mergeLogs(extra=false){
  function count(keys){
    const grid=Array(6).fill(0);
    for(const k of keys)hashes['ABCDE'.indexOf(k)].forEach((slot,i)=>grid[3*i+slot]++);
    return grid;
  }
  const left='ABBB',right='ACCD',a=count(left),b=count(right);
  const merged=a.map((v,j)=>v+(extra?2:1)*b[j]);
  return {a,b,merged,raw:count(left+right+(extra?right:''))};
}
export default function(fig){
  exhibit(fig,327,(c,w,h,[],[key,mode,send])=>{
    const twice=send==='again',bloom=mode==='bits';
    const {a,b,merged}=mergeLogs(twice),m=w/2,k='ABCDE'.indexOf(key);
    const query=[hashes[k][0],hashes[k][1]+3],answer=v=>Math.min(...query.map(j=>v[j]));
    const report=v=>bloom?(answer(v)?'maybe':'absent'):answer(v);
    const grid=(x,y,t,v)=>{
      label(c,t,x,y,'ink-2',11);
      const cw=Math.min(w/7.5,43);
      for(let i=0;i<6;i++){
        const X=x+(i%3-1)*cw,Y=y+30+Math.floor(i/3)*31;
        const selected=query.includes(i),ink=selected?'two':'ink-3';
        tile(c,X-cw/2+2,Y-14,cw-4,27,ink,selected?.24:.10);
        if(bloom)pin(c,X,Y,v[i]?(selected?'two':'one'):'panel',6);
        else label(c,v[i],X,Y,selected?'two':'ink-2',14);
      }
      label(c,key+'   '+report(v),x,y+91,'two');
    };
    const x=w*.255;
    grid(x,17,'West  ·  A B B B',a);grid(w-x,17,'East  ·  A C C D',b);
    for(const side of [-1,1]){
      pointTo(c,[m+side*(m-x),127],[m+side*35,163],'ink-3',1.5);
      if(twice&&side===1)pointTo(c,[m+(m-x)+10,132],[m+45,168],'four',1.5);
    }
    tag(c,bloom?'OR':'+',m,142,45,'one',27);
    grid(m,189,'Merged  ·  '+(twice?'East twice':'once each'),merged);
    label(c,'Probe '+key+'   ·   slots '+(query[0]+1)+' and '+(query[1]-2),m,311);
    const truth=[2,3,2,1,0][k];
    return 'Original occurrences of '+key+' across both logs <b>'+truth+'</b>. '+(bloom?'Merged membership says <b>'+report(merged)+'</b>.': 'Sum of the two local minima '+(answer(a)+answer(b))+'. Minimum after merging <b>'+report(merged)+'</b>.');
  });
}
