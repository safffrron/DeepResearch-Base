import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,ruleLine,curve,pin,handle,setRange} from '../explore.js';

export const samples=[470,130,54,52,51,53,50,52,51,85,53,51,52,50,54];
export function summary(skip){
  const arr=samples.slice(skip).sort((a,b)=>a-b),n=arr.length;
  return {mid:(arr[Math.floor((n-1)/2)]+arr[Math.floor(n/2)])/2,p90:arr[Math.ceil(.9*n)-1],avg:mean(arr)};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,301,(c,w,h,[s])=>{
    const m=w/2,{mid,p90,avg}=summary(s),x=i=>35+(w-70)*i/14;
    label(c,'Synthetic batches   ·   µs per launch',m,15);
    const y=t=>182-143*Math.log2(t/45)/Math.log2(500/45);
    for(const v of [50,100,200,400]){
      ruleLine(c,[25,y(v)],[w-16,y(v)],'ink-3',.6,true);
      label(c,v,13,y(v),'ink-2',10);
    }
    curve(c,samples.map((v,i)=>[x(i),y(v)]),'ink-3',1.25);
    samples.forEach((v,i)=>pin(c,x(i),y(v),i<s?'two':'one',4));
    const u=x(s)-((w-70)/28);
    ruleLine(c,[u,29],[u,204],'two',1.2);
    drag(c,[u,205],'two',u=>setRange(fig,0,(u-35)*14/(w-70)+.5));
    label(c,'Omit first '+s+'   ·   keep '+(15-s),m,240);
    label(c,'Median '+mid+'     p90 '+p90,m,273,'one',15);
    return 'First batch 470 µs per launch. Retained mean <b>'+num(avg,1)+' µs</b>. The cold observation remains part of the report.';
  },{format:[String],action:i=>setRange(fig,0,i?0:2)});
}
