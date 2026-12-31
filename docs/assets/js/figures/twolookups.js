import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,tile} from '../explore.js';

export const findings={"32":{"slots":[0,18,110,512],"quarter":[125,128,146,113],"full":{"bytes":4096,"nll":0.0007036,"correct":512,"lost":0,"won":0,"quarters":[125,128,146,113],"us":[194.22,198.76],"peak":219136,"sample":{"q":3,"target":[2,5],"slots":[5,27,24,22,25,26,18,31],"out":[2,5]}},"suffix":{"bytes":1280,"nll":4.5024052,"correct":73,"lost":439,"won":0,"quarters":[8,9,22,34],"us":[177.69,182.22],"peak":83968,"sample":{"q":3,"target":[2,5],"slots":[5,27,24,22,25,26,18,31],"out":[2,5]}},"mark":{"bytes":1280,"nll":0.0063952,"correct":510,"lost":2,"won":0,"quarters":[124,127,146,113],"us":[179.74,182.16],"peak":83968,"sample":{"q":3,"target":[2,5],"slots":[5,27,24,22,25,26,18,31],"out":[2,5]}},"packed":{"bytes":1280,"nll":0.0007677,"correct":512,"lost":0,"won":0,"quarters":[125,128,146,113],"us":[294.8,299.85],"peak":240640,"sample":{"q":3,"target":[2,5],"slots":[5,27,24,22,25,26,18,31],"out":[2,5]}},"only":{"bytes":1024,"nll":0.0515992,"correct":495,"lost":17,"won":0,"quarters":[120,121,144,110],"us":[179.08,183.66],"peak":71680,"sample":{"q":3,"target":[2,5],"slots":[5,27,24,22,25,26,18,31],"out":[2,5]}}},"64":{"slots":[0,18,121,512],"quarter":[124,128,131,129],"full":{"bytes":8192,"nll":0.0012849,"correct":512,"lost":0,"won":0,"quarters":[124,128,131,129],"us":[208.55,217.74],"peak":415744,"sample":{"q":1,"target":[2,0],"slots":[26,37,16,14,22,27,50,47],"out":[2,0]}},"suffix":{"bytes":2560,"nll":4.465745,"correct":81,"lost":431,"won":0,"quarters":[6,7,14,54],"us":[185.66,190.04],"peak":145408,"sample":{"q":1,"target":[2,0],"slots":[26,37,16,14,22,27,50,47],"out":[3,1]}},"mark":{"bytes":2560,"nll":0.0007873,"correct":512,"lost":0,"won":0,"quarters":[124,128,131,129],"us":[185.34,190.22],"peak":145408,"sample":{"q":1,"target":[2,0],"slots":[26,37,16,14,22,27,50,47],"out":[2,0]}},"packed":{"bytes":2560,"nll":0.001349,"correct":512,"lost":0,"won":0,"quarters":[124,128,131,129],"us":[357.61,393.02],"peak":472064,"sample":{"q":1,"target":[2,0],"slots":[26,37,16,14,22,27,50,47],"out":[2,0]}},"only":{"bytes":1024,"nll":0.0602148,"correct":494,"lost":18,"won":0,"quarters":[119,121,127,127],"us":[180.51,184.66],"peak":71680,"sample":{"q":1,"target":[2,0],"slots":[26,37,16,14,22,27,50,47],"out":[2,0]}}},"128":{"slots":[0,16,102,512],"quarter":[124,133,126,129],"full":{"bytes":16384,"nll":0.0630227,"correct":494,"lost":0,"won":0,"quarters":[120,129,120,125],"us":[237.82,252.34],"peak":808960,"sample":{"q":3,"target":[4,0],"slots":[88,48,2,1,90,59,67,37],"out":[4,0]}},"suffix":{"bytes":5120,"nll":4.6070833,"correct":68,"lost":429,"won":3,"quarters":[5,4,14,45],"us":[195.89,204.0],"peak":268288,"sample":{"q":3,"target":[4,0],"slots":[88,48,2,1,90,59,67,37],"out":[7,1]}},"mark":{"bytes":5120,"nll":0.0007413,"correct":512,"lost":0,"won":18,"quarters":[124,133,126,129],"us":[195.3,203.01],"peak":268288,"sample":{"q":3,"target":[4,0],"slots":[88,48,2,1,90,59,67,37],"out":[4,0]}},"packed":{"bytes":5120,"nll":0.0674011,"correct":486,"lost":10,"won":2,"quarters":[119,127,118,122],"us":[477.89,493.12],"peak":934912,"sample":{"q":3,"target":[4,0],"slots":[88,48,2,1,90,59,67,37],"out":[4,0]}},"only":{"bytes":1024,"nll":0.0437147,"correct":501,"lost":11,"won":18,"quarters":[118,133,125,125],"us":[178.47,183.59],"peak":71680,"sample":{"q":3,"target":[4,0],"slots":[88,48,2,1,90,59,67,37],"out":[4,0]}}}};
export function kept(n,kind,slots){
  const all=series(n,i=>i);
  if(kind==='suffix')return all.slice(-5*n/16);
  if(kind==='only')return slots.slice();
  if(kind==='mark')return slots.concat(all.filter(i=>!slots.includes(i)).slice(8-5*n/16));
  return all;
}
export default function(fig){
  exhibit(fig,364,(c,w,h,[],[len,kind])=>{
    const n=+len,m=w/2,r=findings[n][kind],{slots,q,target,out}=r.sample;
    const keep=kept(n,kind,slots),d=Math.min(26,(w-16)/16);
    label(c,'Prompt 1   ·   '+n+' slots   ·   '+r.bytes+' B',m,16);
    for(let i=0;i<n;i++){
      const col=i%16,row=i>>4,x=m+(col-7.5)*d,y=46+22*row;
      const idx=slots.indexOf(i),on=keep.includes(i),key=idx===q||idx===target[0];
      const ink=key?on?'three':'four':on?'one':'ink-3';
      tile(c,x-d/2+1,y-9,d-2,18,ink,key?.29:on?.22:.055,2);
      if(idx!==-1)label(c,idx,x,y,ink,10);
    }
    label(c,'Needed keys   '+q+' and '+target[0],m,227);
    label(c,'Target   '+target.join(' → ')+'       Generated   '+out.join(' → '),m,255,'ink-strong');
    label(c,'Both right   '+r.correct+' / 512',m,292,'one',15);
    label(c,'Lost '+r.lost+'    ·    gained '+r.won+'    versus full',m,327);
    return 'Teacher-forced loss '+num(r.nll,5)+' nats per answer. Batch of 16, median decode <b>'+r.us.join(' / ')+' µs</b> for answers one and two. Second-step incremental tensor peak '+num(r.peak/1024,2)+' KiB per batch.';
  });
}
