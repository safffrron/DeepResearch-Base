import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, ruleLine, pin, series, curve, tile } from '../explore.js';
import { stump } from './edgeblind.js';

export const labels=[0,0,1,0,1,1,0,1,1,1];
export const sigmoid=t=>1/(1+Math.exp(-t));
export function round(k,logit) {
  const xs=labels.map((_,i)=>i+1),terms=[],link=logit?sigmoid:t=>t;
  const score=x=>terms.reduce((s,h)=>s+.5*h.at(x),logit?Math.log(1.5):.6);
  const fit=x=>link(score(x)),resid=()=>labels.map((y,i)=>y-fit(i+1));
  for(let t=0;t<k;t++)terms.push(stump(xs,resid()));
  return {fit,score,r:resid(),next:stump(xs,resid()),terms};
}
export default function(fig){
  let k=0;
  exhibit(fig,325,(c,w,h,_,[mode])=>{
    const {fit,r,next,terms}=round(k,mode==='logit');
    const x=v=>15+(w-30)*(v-.5)/13.5, y=v=>134-92*v, z=v=>241-49*v;
    label(c,'Fit after '+k+' trees',w/2,16);
    tile(c,x(10),31,x(14)-x(10),123,'two',.12);
    for(const v of [0,1])ruleLine(c,[x(.5),y(v)],[x(14),y(v)],'ink-3',1,true);
    const stair=g=>series(14,i=>[[x(i+.5),g(i+1)],[x(Math.min(14,i+1.5)),g(i+1)]]).flat();
    curve(c,stair(i=>y(fit(i))),'one',2.1);
    labels.forEach((v,i)=>pin(c,x(i+1),y(v),'ink-strong',3));
    label(c,'Next tree · cut at '+num(next.cut,1),w/2,174);
    ruleLine(c,[x(.5),241],[x(14),241]);
    ruleLine(c,[x(next.cut),193],[x(next.cut),296],'ink-2',1,true);
    r.forEach((v,i)=>{
      ruleLine(c,[x(i+1),241],[x(i+1),z(v)],'ink-3',1.5);
      pin(c,x(i+1),z(v),v>0?'one':'two',3.5);
    });
    curve(c,stair(i=>z(next.at(i))),'three',2.2);
    for(const u of [1,5,10,14])label(c,u,x(u),312);
    return 'Next leaf values '+num(next.a,3)+' and '+num(next.b,3)+'. Add half to the '+(mode==='logit'?'log odds':'prediction')+
      '. Predictions at x = 10 and 14 both equal <b>'+num(fit(14),4)+'</b>. '+
      (k?'Largest cut so far '+Math.max(...terms.map(t=>t.cut))+'. ':'')+(k===24?'Last round shown.':'');
  },{action(i){k=i===0?Math.min(k+1,24):i===1?Math.max(k-1,0):i===2?24:0;}});
}
