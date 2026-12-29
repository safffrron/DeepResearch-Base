import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, tile, series, tag } from '../explore.js';

export function flips(block, signs) {
  const n=block?4:12, observed=Math.abs(signs.reduce((a,b)=>a+b,0))*3;
  const scores=series(2**n,code=>{
    let s=0;
    for(let i=0;i<n;i++) s+=code>>i & 1 ? 1 : -1;
    return (block?3:1)*s;
  });
  return {observed, scores, extreme:scores.filter(s=>Math.abs(s)>=observed).length};
}
export default function(fig){
  const signs=[1,1,1,1];
  exhibit(fig,334,(c,w,h,_,[unit])=>{
    const block=unit==='talk', {observed,scores,extreme}=flips(block,signs);
    const pitch=Math.min(91,w/4);
    label(c,'Four speakers · three clips each',w/2,14);
    signs.forEach((s,i)=>{
      const x=w/2+(i-1.5)*pitch;
      if(block) tile(c,x-23,34,46,72,'ink-strong',.08,10);
      for(let j=0;j<3;j++) {
        if(!block)tile(c,x-20,35+j*24,40,21,'ink-strong',.08,6);
        label(c,s>0?'+1':'−1',x,46+24*j,s>0?'one':'two');
      }
      label(c,'ABCD'[i],x,122);
    });
    label(c,'All assignments · |sum| ≥ ' + observed,w/2,150);
    const size=block?4:64, d=140/size;
    scores.forEach((v,i)=>{
      const x=w/2-70+(i%size+.5)*d,y=171+(Math.floor(i/size)+.5)*d, hit=Math.abs(v)>=observed;
      if(block) tag(c,v>0?'+'+v:v,x,y,d-3,hit?'four':'ink-2',d-3);
      else tile(c,x-d/2,y-d/2,d-.25,d-.25,hit?'four':'ink-3',hit?1:.33,0);
    });
    return '<b>' + extreme + ' of ' + scores.length + '</b> assignments at least as extreme. Two-sided p = ' + num(extreme/scores.length,6) +
      (block ? '. One coin per speaker.' : '. This treats twelve clips as separately randomised. That never happened.');
  },{action(i){if(i===4)signs.fill(1);else signs[i]*=-1;}});
}
