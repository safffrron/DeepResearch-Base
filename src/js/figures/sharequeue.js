import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, series, pin, ruleLine, tag, tile } from '../explore.js';

export const jobs=(z,s,shared)=>10+4*z-(shared?.9*(z+s):0);
export default function(fig){
  let use=[1,0,0,0,0,0];
  exhibit(fig,332,(c,w,h,_,[mode])=>{
    const shared=mode==='pool',n=use.reduce((a,b)=>a+b),s=n-use[0];
    const pos=series(6,i=>[w/2+Math.min(w*.35,164)*Math.sin(i*Math.PI/3),143-104*Math.cos(i*Math.PI/3)]);
    pos.forEach(([x,y],i)=>{
      if(!shared)return;
      ruleLine(c,[x,y],[w/2,143],use[i]?'two':'ink-3',use[i]?2.6:1,true);
      if(use[i])pin(c,.41*x+.59*w/2,.41*y+.59*143,'two',3.6);
    });
    tag(c,shared?'Shared':'Isolated',w/2,143,74,'ink-strong',39);
    pos.forEach(([x,y],i)=>{
      const ink=use[i]?'two':'one';
      if(!i)tile(c,x-38,y-26,76,52,'ink-strong',.12,12);
      tile(c,x-33,y-21,66,42,'panel');
      tile(c,x-33,y-21,66,42,ink,.12,7);
      label(c,'ABCDEF'[i]+'  '+(use[i]?'on':'off'),x,y-9,ink);
      label(c,num(jobs(use[i],n-use[i],shared),1),x,y+9,'ink-strong',14);
    });
    label(c,'A with '+s+' others using it',w/2,292);
    label(c,'off  '+num(jobs(0,s,shared),1)+'    →    on  '+num(jobs(1,s,shared),1),w/2,315,'ink-strong',14);
    return 'A’s direct gain <b>'+num(jobs(1,s,shared)-jobs(0,s,shared),1)+'</b> documents. '+
      'Current team average '+num(10+n*(4/6-(shared?.9:0)),2)+'. All on versus all off per person <b>'+num(jobs(1,5,shared)-10,1)+'</b>.';
  },{action(i){if(i<6)use[i]=1-use[i];else use.fill(i===6?1:0);}});
}
