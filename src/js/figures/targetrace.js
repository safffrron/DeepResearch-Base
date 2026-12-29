import { num } from '../kit.js';
import { exhibit,mean } from '../waymarks.js';
import { label, series, curve, ruleLine, pin, handle, setRange } from '../explore.js';

export const errors=[[.27,.20,.15,.12,.10,.091,.09],[.40,.28,.20,.14,.098,.07,.05]];
export function law(y,range){
  const ids=range==='early'?[0,1,2,3]:range==='late'?[3,4,5,6]:series(7,i=>i);
  const mx=mean(ids),my=mean(ids.map(i=>Math.log(y[i])));
  const b=mean(ids.map(i=>(i-mx)*(Math.log(y[i])-my)))/mean(ids.map(i=>(i-mx)**2));
  const a=my-b*mx;
  return {at:i=>Math.exp(a+b*i),need:t=>100*2**((Math.log(t)-a)/b),ids,b};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,299,(c,w,h,[pct],[range])=>{
    const t=pct/100,x=i=>28+(w-56)*i/6,y=p=>226-188*(p-.04)/.38;
    const fits=errors.map(values=>law(values,range));
    label(c,'Validation error · size doubles',w/2,15);
    for(const p of [.1,.2,.3,.4]){
      label(c,num(p,1),14,y(p));ruleLine(c,[x(0),y(p)],[x(6),y(p)],'ink-3',1,true);
    }
    c.save();c.beginPath();c.rect(x(0)-6,29,x(6)-x(0)+12,202);c.clip();
    for(const [j,f] of fits.entries()){
      const ink=j?'two':'one';
      curve(c,series(121,i=>[x(i/20),y(f.at(i/20))]),ink,1.8);
      errors[j].forEach((v,i)=>{
        pin(c,x(i),y(v),ink,4.4);if(!f.ids.includes(i))pin(c,x(i),y(v),'panel',2.9);
      });
      const u=Math.log2(f.need(t)/100);
      if(u>=0&&u<=6)ruleLine(c,[x(u),y(t)],[x(u),227],ink,2,true);
    }
    c.restore();
    ruleLine(c,[x(0),y(t)],[x(6),y(t)],'ink-strong',1.4);
    drag(c,[x(6),y(t)],'one',(_,v)=>setRange(fig,0,Math.round(4+(226-v)*38/188)));
    for(const i of [0,2,4,6])label(c,100*2**i,x(i),248);
    fits.forEach((f,i)=>label(c,(i?'B':'A')+' ≈ '+Math.round(f.need(t)),w*(i?.73:.27),277,i?'two':'one'));
    return 'To reach '+pct+'% error, fitted size ratio A/B = <b>'+num(fits[0].need(t)/fits[1].need(t))+'</b>. First measured sizes meeting it, '+
      errors.map((a,i)=>{const j=a.findIndex(p=>p<=t);return (i?'B ':'A ')+(j<0?'unreached':100*2**j);}).join(', ')+'.';
  });
}
