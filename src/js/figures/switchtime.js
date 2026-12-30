import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, tile, pin, ruleLine, curve, handle, setRange } from '../explore.js';
import { tape } from './pressbook.js';

export function run(rows,window){
  const count=[0,0],wins=[0,0],history=[];
  let dyn=0,chosen=0,best=[0,0],wait=null;
  const half=rows.length/2;
  rows.forEach(({mu,out},i)=>{
    if(i>window){
      const j=i-window-1,old=history[j].a;
      count[old]--;wins[old]-=rows[j].out[old];
    }
    const index=count.map((n,j)=>n?wins[j]/n+Math.sqrt(2*Math.log(i+1)/n):Infinity);
    const a=Number(index[1]>index[0]);
    count[a]++;wins[a]+=out[a];
    dyn+=.8-mu[a];chosen+=mu[a];best=best.map((s,j)=>s+mu[j]);
    history.push({a,dyn,fixed:Math.max(...best)-chosen});
    if(wait===null&&i+1>=half+20&&history.slice(-20).filter(v=>v.a===1).length>=16)wait=i+1-half;
  });
  return {history,wait};
}
export default function(fig){
  let seed=1;
  const grip=handle(fig);
  exhibit(fig,311,(c,w,h,[window,t],[mode])=>{
    const rows=tape(400,seed),runs=[run(rows,400),run(rows,window)];
    const X=i=>12+(w-24)*i/399,max=Math.max(10,...runs.flatMap(r=>r.history.map(a=>Math.abs(a[mode]))));
    const Y=v=>mode==='dyn'?165-v*126/max:106-65*v/max;
    ruleLine(c,[12,Y(0)],[w-12,Y(0)]);
    ruleLine(c,[X(199.5),29],[X(199.5),263],'four',1,true);
    label(c,'Mean gaps  ·  '+(mode==='dyn'?'moving oracle':'best fixed so far'),w/2,12);
    runs.forEach((r,j)=>{
      const ink=j?'two':'one';
      const y=203+43*j;
      label(c,(j?'Window':'All history')+'   ·   recovery '+(r.wait??'unreached'),w/2,y-18,ink,11);
      curve(c,r.history.map((a,i)=>[X(i),Y(a[mode])]),ink,2);
      r.history.forEach((a,i)=>tile(c,X(i),y-7,Math.max(1,(w-24)/399),14,a.a?'two':'one',.72,0));
      pin(c,X(t-1),Y(r.history[t-1][mode]),ink);
    });
    ruleLine(c,[X(t-1),30],[X(t-1),284],'ink-2',1,true);
    grip(c,[X(t-1),284],'one',x=>setRange(fig,1,1+(x-12)*399/(w-24)));
    return 'Tape '+seed+' · Order '+t+' · Window '+window+' · Full / windowed gap <b>'+runs.map(r=>num(r.history[t-1][mode],1)).join(' / ')+'</b>. Recovery requires 16 choices of B in 20 new rounds.';
  },{action:i=>{seed=i?1:seed+1;}});
}
