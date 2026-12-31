import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { sigmoid,softplus } from '../letters.js';
import { label, pointTo, ruleLine, tag } from '../explore.js';

export function paths(h){
  const p=sigmoid(h),adv=1-h;
  return {p,adv,actor:-adv*(1-p),leak:-softplus(-h),critic:h-1};
}
export default function(fig){
  exhibit(fig,280,(c,w,h,[k],[mode])=>{
    const x=k/10,q=paths(x),open=mode==='open',joint=mode==='joint';
    const left=w*.24,right=w*.76;
    tag(c,'Shared h  '+num(x,1),w/2,21,132);
    pointTo(c,[w/2,39],[left,74],'one');
    pointTo(c,[w/2,39],[right,74],'two');
    tag(c,'π  '+num(q.p,3),left,93,Math.min(128,w*.45));
    tag(c,'V  '+num(x,2),right,93,Math.min(128,w*.45),'two');
    pointTo(c,[left,110],[left,174],'one');
    pointTo(c,[right,110],[left+21,174],open?'four':'ink-3');
    if(!open)ruleLine(c,[w/2-5,129],[w/2+7,149],'four',3);
    if(joint)pointTo(c,[right,110],[right,174],'two');
    label(c,'Actor loss',left,191,'one');
    label(c,joint?'Critic loss':'Critic off',right,191,'two');
    const total=q.actor+(open?q.leak:0)+(joint?q.critic:0);
    tag(c,'Derivative   '+num(total,4),w/2,239,166,open?'four':'three');
    return 'h = '+num(x,1)+' · Advantage '+num(q.adv,2)+' · Policy path '+num(q.actor,4)+' · Via advantage '+num(open?q.leak:0,4)+' · Critic '+num(joint?q.critic:0,4)+'.';
  },{format:[k=>num(k/10,1)]});
}
