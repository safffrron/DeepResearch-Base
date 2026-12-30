import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { softmax, sum } from '../letters.js';
import { label, tile, ruleLine, tag } from '../explore.js';

export function readout(xs,n,q,blocked,pad=0){
  const weights=blocked?xs.map(()=>0):softmax(xs.map(x=>q*x));
  return {avg:mean(xs),naive:(sum(xs)+(n-xs.length)*pad)/n,
    special:sum(weights.map((p,i)=>p*xs[i])),weights};
}
export default function(fig){
  let extra=0,pad=0;
  exhibit(fig,321,(c,w,h,[k],[mode])=>{
    const q=k/2,front=mode==='first',n=4+extra;
    const rows=[[2,-1],[2,-1,-1,-1]].map((xs,i)=>{
      const a=readout(xs,n,q,front,pad), y=27+148*i;
      const dx=Math.min((w-4)/(n+1),57),left=w/2-dx*n/2;
      const slot=j=>left+(front?j+1:j)*dx, token=left+(front?0:n)*dx;
      label(c,'Text '+(i+1)+'  ·  '+xs.length+' words',w/2,y-14);
      for(let j=0;j<n;j++){
        const real=j<xs.length,x=slot(j), ink=real?'one':'ink-3';
        tile(c,x-dx*.44,y,dx*.88,28,ink,real?.18:.08);
        label(c,real?String(xs[j]):'p'+pad,x,y+14,ink,12);
        if(real&&!front){
          ruleLine(c,[x,y+50],[token,y+72],'two',.6+4*a.weights[j]);
          tag(c,num(a.weights[j],2),x,y+40,Math.min(40,dx*.94),'two',18);
        }
      }
      tag(c,'S',token,y+14,.88*dx,'two',28);
      ruleLine(c,[token,y+29],[token,y+72],'two',1,true);
      if(front)label(c,'No later words visible',w*.57,y+51,'four');
      [a.avg,a.naive,a.special].forEach((v,j)=>{
        const mid=(j+.5)*w/3, ink=['one','four','two'][j];
        label(c,['Mean','All slots','S reads'][j],mid,y+87,ink,11);
        label(c,num(v,3),mid,y+107,ink,14);
      });
      return a;
    });
    label(c,n+' word slots  ·  p'+pad+' is padding',w/2,h-13,'ink-2',11);
    return 'Query '+num(q,1)+' · '+n+' slots · First text, masked mean <b>'+num(rows[0].avg,3)+'</b>, unmasked <b>'+num(rows[0].naive,3)+'</b>. '+
      (front?'A causal first token sees no words. Its fallback is zero.':'Summary logits <b>'+rows.map(a=>num(a.special,3)).join(' / ')+'</b>.');
  },{format:[x=>num(x/2,1)],action:i=>{if(i===0)extra=2-extra;else pad=3-pad;}});
}
