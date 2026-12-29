import { color, num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, pin, curve, ruleLine, handle, setRange } from '../explore.js';

export function conditional(x,ell,noise){
  const k=Math.exp(-.5*(x/ell)**2),latent=1-k*k/(1+noise);
  return {m:2*k/(1+noise),latent,reading:latent+noise};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,313,(c,w,h,[u,len,noise],[kind])=>{
    const x=t=>18+(t+4)*(w-36)/8,y=v=>148-31*v;
    const at=t=>conditional(t,len/10,noise/10),vals=series(201,i=>at(i/25-4));
    for(const [field,ink] of [['reading','two'],['latent','one']]){
      if(field==='reading'&&kind==='latent')continue;
      const edge=sign=>vals.map((p,i)=>[x(i/25-4),y(p.m+sign*1.96*Math.sqrt(p[field]))]);
      const top=edge(1),bottom=edge(-1);
      c.save();c.fillStyle=color(ink);c.globalAlpha=.14;c.beginPath();
      for(const [u,v] of [...top,...bottom.slice().reverse()])c.lineTo(u,v);
      c.closePath();c.fill();c.restore();
      curve(c,top,ink,1.25);curve(c,bottom,ink,1.25);
    }
    ruleLine(c,[18,y(0)],[w-18,y(0)],'ink-3',1,true);
    curve(c,vals.map((p,i)=>[x(i/25-4),y(p.m)]),'one',2.5);
    pin(c,x(0),y(2),'ink-strong',4);
    const t=u/10,p=at(t);
    ruleLine(c,[x(t),27],[x(t),247],'ink-2',1,true);
    drag(c,[x(t),y(p.m)],'one',r=>setRange(fig,0,Math.round(80*(r-18)/(w-36)-40)));
    for(const v of [-4,-2,0,2,4])label(c,v,x(v),267);
    label(c,'Latent function',w*.25,293,'one');
    if(kind==='both')label(c,'New reading',w*.75,293,'two');
    return 'At x = '+num(t,1)+', mean <b>'+num(p.m,3)+'</b>. Variances, latent <b>'+num(p.latent,3)+
      '</b> and new measurement <b>'+num(p.reading,3)+'</b>.';
  },{format:[v=>num(v/10,1),v=>num(v/10,1),v=>num(v/10,1)],action(i){setRange(fig,0,i?40:0);}});
}
