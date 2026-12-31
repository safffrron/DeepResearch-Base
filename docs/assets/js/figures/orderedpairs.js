import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,pin,setRange,tile} from '../explore.js';

export function trial(x,y,p,q) {
  const a=x<p;
  const b=y<q;
  return (a?'H':'T')+(b?'H':'T');
}
export function masses(p,q,r) {
  const a=(1-r)*p*(1-q), b=(1-r)*(1-p)*q;
  return {a,b,win:a+b?a/(a+b):null};
}
export default function(fig){
  let k=36;
  exhibit(fig,309,(c,w,h,[p,q],[mode])=>{
    const r=mode==='fresh'?0:mode==='copy'?.5:1;
    const {a,b,win}=masses(p/10,q/10,r);
    const s=Math.min((w-24)/10,20),start=w/2-5*s,dx=k%10,dy=Math.floor(k/10);
    const get=(x,y)=>trial(x,y,p,q);
    label(c,mode==='fresh'?'All pairs':mode==='copy'?'Fresh half only':'No fresh draws',w/2,14);
    for(let x=0;x<10;x++)for(let y=0;y<10;y++){
      const res=get(x,y),ink=res==='HT'?'one':res==='TH'?'two':'ink-3';
      const u=start+x*s,v=31+y*s;
      tile(c,u,v,s-2,s-2,ink,r<1?res[0]===res[1]?.1:.5:.05);
      if((dx===x&&dy===y)||(dx===y&&dy===x))pin(c,u+s/2-1,v+s/2-1,dx===x?'ink-strong':'three',4);
    }
    ruleLine(c,[start,31],[start+s*10,31+s*10],'ink-2',1,true);
    label(c,r===1?'Only HH and TT':get(dx,dy)+'    ↔    '+get(dy,dx),w/2,250);
    tag(c,'HT   '+num(a,3),w*.26,284,100,'one');
    tag(c,'TH   '+num(b,3),w*.74,284,100,'two');
    return win===null?'Every pair restarts. No winner exists.':'HT wins <b>'+num(100*win,2)+'%</b> of decisions. Mean wait <b>'+num(2/(a+b))+'</b> tosses.';
  },{format:[x=>x*10+'%',x=>x*10+'%'],action:(i,[p,q])=>{
    if(i===0)setRange(fig,1,p);
    if(i===1){setRange(fig,1,p);setRange(fig,0,q)}
    if(i===2)k=(k+37)%100;
  }});
}
