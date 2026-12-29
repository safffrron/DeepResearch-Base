import { num } from '../kit.js';
import { exhibit,mean } from '../waymarks.js';
import { label, series, tile, ruleLine } from '../explore.js';

export function ledger(k,focus){
  const a=[90*k,10*k,0],b=focus?[4,1,5]:[0,0,10];
  const f=([t,p,n])=>2*t/(2*t+p+n);
  return {a,b,scores:[f(a),f(b)],micro:f(a.map((v,i)=>v+b[i])),macro:mean([f(a),f(b)]),
    weighted:(90*k*f(a)+10*f(b))/(90*k+10)};
}
export default function(fig){
  exhibit(fig,291,(c,w,h,[k],[mode])=>{
    const q=ledger(k,mode==='rare'),d=Math.min((w-32)/10,34);
    [q.a,q.b].forEach(([t,p,n],i)=>{
      const y=26+i*123;
      label(c,(i?'Rare':'Common')+' · F₁ '+num(q.scores[i],3),w/2,y-9,'ink-strong');
      const unit=i?1:10*k;
      series(11,j=>{
        const m=j*unit,x=w/2+(j%10-4.5)*d,Y=y+(j>=10?57:25);
        if(m>=t+n+p)return;
        const ink=m<t?'three':m<t+n?'four':'two';
        tile(c,x-d*.4,Y-12,d*.8,24,ink,.16,4);
        label(c,m<t?'✓':m<t+n?'×':'+',x,Y,ink,14);
      });
      label(c,'One card = '+unit,w/2,y+83);
    });
    ruleLine(c,[15,124],[w-15,124]);
    label(c,'✓ hit',w*.14,264,'three');label(c,'× missed',w*.48,264,'four');label(c,'+ false call',w*.82,264,'two');
    return 'Macro <b>'+num(q.macro,3)+'</b>, micro <b>'+num(q.micro,3)+'</b>, positive-support weighted <b>'+num(q.weighted,3)+'</b>.';
  });
}
