import { num } from '../kit.js';
import { sigmoid,softplus } from '../letters.js';
import { exhibit, mean } from '../waymarks.js';
import { label, pin, ruleLine, tile, tag, handle, setRange } from '../explore.js';
import { batch } from './twomasks.js';

export function epochs(step,refresh=false){
  const features=[2,.5,1,1],actions=[1,1,1,0],{adv}=batch();
  const old=Object.freeze(actions.map(()=>-Math.log(2))),results=[];
  let theta=0;
  for(let t=0;t<=2;t++){
    const probs=features.map(x=>sigmoid(x*theta));
    const logs=features.map((x,i)=>-softplus((1-2*actions[i])*x*theta));
    const ratio=logs.map((v,i)=>Math.exp(v-(refresh?v:old[i])));
    const active=ratio.map((r,i)=>adv[i]>0?r<=1.2:r>=.8);
    const grad=mean(ratio.map((r,i)=>active[i]?adv[i]*r*features[i]*(actions[i]-probs[i]):0));
    const kl=mean(probs.map(p=>-.5*Math.log(4*p*(1-p))));
    const outside=mean(ratio.map(r=>Number(r<.8||r>1.2)));
    results.push({theta,grad,kl,outside,probs,logs,old,ratio,active,sampled:mean(logs.map((v,i)=>old[i]-v))});
    theta+=step*grad;
  }
  return results;
}
export default function(fig){
  const grip=handle(fig);
  exhibit(fig,293,(c,w,h,[k,t],[mode])=>{
    const all=epochs(k/100,mode==='reset'), a=all[t];
    const X=v=>18+(w-36)*v/2;
    label(c,'Action likelihood ratios',w/2,14);
    tile(c,X(.8),34,X(1.2)-X(.8),127,'three',.13);
    for(const x of [.8,1.2])label(c,String(x),X(x),174,'ink-3',11);
    a.ratio.forEach((r,i)=>{
      const y=53+30*i,ink=a.active[i]?'one':'four';
      label(c,String(i+1),9,y);
      ruleLine(c,[X(0),y],[X(2),y],'ink-3',1,true);
      ruleLine(c,[X(1),y],[X(r),y],ink,2.8);
      pin(c,X(r),y,ink,4);
      label(c,num(r,3),X(r)+(r>1.35?-23:23),y-8,ink,10);
    });
    tag(c,'θ  '+num(a.theta,4),w*.25,205,Math.min(135,w*.46));
    tag(c,'KL  '+num(a.kl,4),w*.75,205,Math.min(135,w*.46),'two');
    ruleLine(c,[22,247],[w-22,247]);
    for(let j=0;j<3;j++)label(c,['Start','One','Two'][j],22+(w-44)*j/2,273,'ink-2',11);
    grip(c,[22+(w-44)*t/2,247],'one',u=>setRange(fig,1,2*(u-22)/(w-44)));
    return 'Step size '+num(k/100,2)+' · After '+t+' updates · Gradient '+num(a.grad,4)+' · Outside band <b>'+num(100*a.outside,0)+'%</b> · Sample log gap '+num(a.sampled,4)+' · True old-policy KL averaged on the four states '+num(a.kl,4)+'.';
  },{format:[k=>num(k/100,2),String]});
}
