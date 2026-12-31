import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,series,pointTo,tag,handle,setRange,pin,ruleLine} from '../explore.js';

// Directed pairs AB, BC, CA. Each group has scores log(3), 0, -log(3)
// assigned in the order shown. All pairs are sampled at the same rate.
export function panel(f){
  const groups=[[.75,.75,.1],[.1,.75,.75],[.75,.1,.75]];
  const mix=[f,(1-f)/2,(1-f)/2];
  const obs=series(3,j=>mix.reduce((s,w,i)=>s+w*groups[i][j],0));
  const logit=p=>Math.log(p/(1-p));
  let l=Math.max(...obs)-1,r=Math.min(...obs);
  for(let j=0;j<65;j++){
    const d=(l+r)/2;
    if(obs.reduce((s,v)=>s+logit(v-d),0)>0)l=d;else r=d;
  }
  const fit=obs.map(v=>v-(l+r)/2);
  const risk=(p,q)=>p.reduce((s,v,i)=>s-(v*Math.log(q[i])+(1-v)*Math.log1p(-q[i]))/3,0);
  const sub=groups.reduce((s,g,j)=>s+mix[j]*risk(g,g),0);
  return {groups,mix,obs,fit,sub,pooled:risk(obs,fit),blind:risk(obs,obs)};
}

export default function(fig){
  const drag=handle(fig);
  exhibit(fig,377,(c,w,h,[v],[mode])=>{
    const {groups,mix,obs,fit,sub,pooled,blind}=panel(v/60);
    const rates=mode==='all'?obs:mode==='fit'?fit:groups[+mode];
    const m=w/2,s=Math.min(w*.35,142),x=t=>24+(w-48)*t;
    for(const i of [0,1,2]){
      const t=m+(i-1)*Math.min(w*.32,136),ink=['one','two','three'][i];
      label(c,['A › B › C','B › C › A','C › A › B'][i],t,17,ink);
      label(c,num(mix[i]*100,1)+'%',t,40,ink);
    }
    const corners=[[m,105],[m+s,260],[m-s,260]];
    for(let i=0;i<3;i++){
      const [a,b]=corners[i],[u,t]=corners[(i+1)%3];
      const p=f=>[a+(u-a)*f,b+(t-b)*f],ink=rates[i]>.500001?'three':rates[i]<.499999?'four':'ink-2';
      const gap=i===1?35/(2*s):.115;
      ruleLine(c,p(.13),p(.5-gap),ink,2);
      pointTo(c,p(.5+gap),p(.87),ink,2);
      const [cx,cy]=p(.5);
      tag(c,num(100*rates[i],1)+'%',cx,cy,62,ink);
      tag(c,'ABC'[i],a,b,32,'ink-strong',31);
    }
    label(c,'Chance the tail beats the tip',m,301);
    const u=x(v/60);
    for(let j=0;j<=60;j++)pin(c,x(j/60),330,'one',1.25);
    drag(c,[u,330],'one',a=>setRange(fig,0,60*(a-24)/(w-48)));
    label(c,'Share of group 1',m,359);
    return 'Expected log loss per new vote in nats. One score per item <b>'+num(pooled,4)+'</b>. One rate per pair '+num(blind,4)+'. With known group <b>'+num(sub,4)+'</b>.';
  },{format:[v=>v===20?'⅓':num(v*100/60,1)+'%'],action:()=>setRange(fig,0,20)});
}
