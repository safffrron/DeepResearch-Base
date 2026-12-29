import {num} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,stroke} from '../press.js';
// Captured with tools/efficient/latency.py on Apple M1. Quartiles in microseconds.
export const timings=[
  [[29.66,30.01,30.28],[2197.06,2244.17,2350.12],[29.26,30.34,31.10],[17.9,18.79,18.92]],
  [[120,123.19,124.66],[2262.79,2361.83,2420.21],[116.16,123.10,123.85],[44.39,44.74,45.21]]
];
export default function(fig){
  exhibit(fig,207,(c,w,h,_,[i])=>{
    const data=timings[i],x=w<360?77:108,width=w-x-69;
    centred(c,'Time in µs   ·   log scale',w/2,13);
    data.forEach(([a,b,d],j)=>{
      const y=47+37*j;
      bar(c,w,y,['Decoded','Expand','Merged','Factors'][j],Math.log10(b)/4,num(b,2),['one','two','one','two'][j]);
      for(const v of [a,d]){
        const u=x+width*Math.log10(v)/4;
        stroke(c,[u,y-10],[u,y+10],'ink',1.25);
      }
    });
    [0,2,4].forEach(v=>centred(c,String(10**v),x+width*v/4,191,'ink-2',11));
    return 'Expansion plus multiplication takes <b>'+num(data[1][1]/data[0][1])+'×</b> the time of the decoded call. The merged product takes <b>'+num(data[2][1]/data[3][1])+'×</b> the factor time. Compare within pairs.';
  });
}
