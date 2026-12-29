import { pin } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { stroke } from '../press.js';
// Captured with tools/efficient/latency.py on Apple M1. Quartiles in microseconds.
export const timings=[
  [[29.66,30.01,30.28],[2197.06,2244.17,2350.12],[29.26,30.34,31.10],[17.9,18.79,18.92]],
  [[120,123.19,124.66],[2262.79,2361.83,2420.21],[116.16,123.10,123.85],[44.39,44.74,45.21]]
];
export default function(fig){
  let zoom=false;
  exhibit(fig,289,(c,w,h,_,[i])=>{
    const data=timings[i], x0=15, x1=w-15;
    centred(c,zoom?'Each row relative to its median':'Measured times   ·   log µs',w/2,15,'ink-strong',14);
    data.forEach(([a,b,d],j)=>{
      const y=68+57*j, ink=j%2?'two':'one';
      const X=t=>x0+(x1-x0)*(zoom?(.5+(t/b-1)/.2):Math.log10(t)/4);
      centred(c,['Decoded','Expand','Merged','Factors'][j]+'   '+[a,b,d].map(v=>num(v,2)).join('  ·  '),w/2,y-21,ink,w<300?11:12);
      stroke(c,[x0,y],[x1,y],'ink-3',.8);
      stroke(c,[X(a),y],[X(d),y],ink,4);
      for(const t of [a,d]) stroke(c,[X(t),y-6],[X(t),y+6],ink,1.5);
      pin(c,X(b),y,ink,5);
    });
    (zoom?['90%','100%','110%']:['1','100','10,000']).forEach((s,j)=>centred(c,s,25+j*(w-50)/2,269));
    return 'Expansion plus multiplication takes <b>'+num(data[1][1]/data[0][1])+'×</b> the time of the decoded call. The merged product takes <b>'+num(data[2][1]/data[3][1])+'×</b> the factor time. Compare within pairs.';
  },{action:i=>{zoom=i===0;}});
}
