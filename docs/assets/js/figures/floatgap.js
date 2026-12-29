import { label, ruleLine, pointTo, pin, setRange } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { pow, quantise, formats } from '../scaling.js';
export default function(fig){
  exhibit(fig,308,(c,w,h,[e,k])=>{
    const x=pow(e),a=pow(e-k);
    const z=formats.map((_,j)=>(quantise(x+a,j)-x)/a);
    formats.forEach(({name,p,emin},i)=>{
      const step=pow(Math.max(emin,e)-p+1), units=a/step;
      // At an exact tick use it as the left endpoint, including subnormals.
      const lower=Math.floor(units), offset=units-lower, result=z[i]?units:0;
      const y=52+i*95, L=40, R=w-40, ink=['one','two','three'][i];
      label(c,name+'    ·    '+pct(z[i])+' retained',w/2,y-36,ink,13);
      ruleLine(c,[L,y],[R,y]);
      for(const [j,v] of [[0,lower],[1,lower+1]]){
        const u=j?R:L;
        ruleLine(c,[u,y-8],[u,y+8],ink,2);
        label(c,'+'+v,u,y+22,ink,11);
      }
      ruleLine(c,[w/2,y-6],[w/2,y+6],'ink-3',1,true);
      pointTo(c,[L+(R-L)*offset,y-22],[L+(R-L)*offset,y-4],'ink-strong');
      pin(c,result===lower?L:R,y,ink,5);
    });
    label(c,'Ticks count representable steps from x',w/2,287,'ink-2',w<310?11:12);
    return 'Increment <b>'+a.toExponential(3)+'</b> at '+x.toExponential(3)+'. The starting power is exactly representable. Retained fractions for FP32, FP16 and BF16 are '+z.map(pct).join(', ')+'.';
  },{action:(i,[,k])=>setRange(fig,1,k+(i?-1:1)),format:[String,String]});
}
