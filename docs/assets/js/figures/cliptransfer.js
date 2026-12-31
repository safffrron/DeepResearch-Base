import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,series,ruleLine,curve,pin,handle,setRange} from '../explore.js';

export const limits=[1,1.5,2,3,4,6,8];
export function cal(clipped,tail){
  const data=series(100,i=>i<tail?(i%2?6:-6):((i*37%101)-50)/40);
  const q=data.map(x=>Math.max(-7,Math.min(7,Math.round(x*7/clipped)))*clipped/7);
  const loss=mean(data.map((x,i)=>(q[i]-x)**2));
  return {loss,data,q};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,303,(c,w,h,[idx,tail])=>{
    const m=w/2,X=i=>27+i*(w-54)/6,Y=v=>159-113*Math.log1p(100*v)/Math.log(801);
    label(c,'Mean squared error  ·  compressed scale',m,16,'ink-2',11);
    const best=[];
    for(const [n,ink] of [[0,'one'],[tail,'two']]){
      const vals=limits.map(t=>cal(t,n).loss);
      best.push(vals.indexOf(Math.min(...vals)));
      curve(c,vals.map((v,i)=>[X(i),Y(v)]),ink,2);
      vals.forEach((v,i)=>pin(c,X(i),Y(v),ink,i===best.at(-1)?5:2.8));
    }
    limits.forEach((v,i)=>label(c,v,X(i),184));
    ruleLine(c,[X(0),210],[X(6),210]);
    drag(c,[X(idx),210],'three',u=>setRange(fig,0,6*(u-27)/(w-54)));
    label(c,'Calibration  '+limits[best[0]]+'      Shifted  '+limits[best[1]],m,245);
    label(c,'Best threshold in each sample',m,275);
    return 'At ±'+limits[idx]+', calibration MSE <b>'+num(cal(limits[idx],0).loss,4)+'</b>. Shifted MSE <b>'+num(cal(limits[idx],tail).loss,4)+'</b>.';
  },{format:[v=>String(limits[v]),v=>v+'%'],action:(i,[v,t])=>{
    const vals=limits.map(p=>cal(p,i?t:0).loss);
    setRange(fig,0,vals.indexOf(Math.min(...vals)));
  }});
}
