// Reuse the same integrators as the dynamics figures. Every run begins at x(0)=1.
import { num } from '../kit.js';
import { STEP } from '../waves.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function errors(method,k){
  const N=2**k,h=1/N;
  let v=[1],first;
  for(let j=0;j<N;j++){
    v=STEP[method]((t,x)=>x,h*j,v,h);
    if(!j)first=v[0];
  }
  return {local:Math.abs(Math.exp(h)-first),global:Math.abs(Math.E-v[0]),end:v[0]};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,349,(c,w,h,[k],[method,mode])=>{
    const all=series(9,i=>errors(method,i)),X=i=>43+(w-65)*i/7,Y=e=>57-13*Math.log10(e);
    label(c,'Error after halving the step',w/2,17,'ink-strong',14);
    for(const p of [0,3,6,9,12]){
      ruleLine(c,[X(0),Y(10**-p)],[X(7),Y(10**-p)],'panel-2');
      label(c,p?'10⁻'+String(p).split('').map(a=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[a]).join(''):'1',19,Y(10**-p),'ink-3',11);
    }
    for(let j=0;j<=7;j++)label(c,String(2**j),X(j),250,'ink-2',10);
    for(const [key,ink] of [['local','two'],['global','one']]){
      const points=all.slice(0,8).map((e,i)=>[X(i),Y(e[key])]);
      curve(c,points,ink,mode===key?2.7:1.2);
      for(const [x,y] of points)pin(c,x,y,ink,2.6);
    }
    const A=all[k],B=all[k+1],C=all[k+2],ratio=A[mode]/B[mode],obs=Math.log2(ratio);
    const ink=mode==='global'?'one':'two',corner=[X(k+1),Y(A[mode])];
    ruleLine(c,[X(k),Y(A[mode])],corner,ink,1.3,true);
    ruleLine(c,corner,[X(k+1),Y(B[mode])],ink,1.3,true);
    pin(c,X(k+1),Y(B[mode]),ink,5);
    drag(c,[X(k),Y(A[mode])],ink,x=>setRange(fig,0,7*(x-43)/(w-65)));
    label(c,'Steps per unit interval',w/2,270);
    tag(c,'Ratio   '+num(ratio,2),w/2-57,310,109,ink);
    tag(c,'Order   '+num(obs,3),w/2+57,310,109,ink);
    const blind=Math.log2(Math.abs((A.end-B.end)/(B.end-C.end)));
    return (mode==='local'?'One step from the exact start':'At the fixed endpoint t = 1')+
      ', the error changes from <b>'+A[mode].toExponential(4)+'</b> to <b>'+B[mode].toExponential(4)+'</b>. '+
      'Three endpoint runs without using the exact answer give global order '+num(blind,3)+'.';
  },{format:[k=>'1/'+2**k],action:(i,[k])=>setRange(fig,0,i===0?Math.max(0,k-1):i===1?Math.min(6,k+1):0)});
}
