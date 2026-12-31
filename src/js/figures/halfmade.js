import {exhibit} from '../waymarks.js';
import {label,tag,ruleLine,pointTo,tile,setRange} from '../explore.js';

export function lifetime(stop){
  // An acquire that fails has not transferred anything to Handle.
  const done=[],events=[];
  for(const name of ['F','B','L','J']){
    if(stop===name){events.push('!'+name);break;}
    done.push(name);events.push('+'+name);
  }
  while(done.length)events.push('-'+done.pop());
  if(stop!=='ok')events.push('catch');
  return events;
}

export default function(fig){
  exhibit(fig,326,(c,w,h,[n],[stop])=>{
    const events=lifetime(stop),k=Math.min(events.length,n),past=events.slice(0,k);
    const limit=events.length,input=fig.querySelector('input');
    if(+input.max!==limit){
      input.max=limit;
      if(n>limit)setRange(fig,0,limit);
    }
    const m=w/2,g=Math.min((w-10)/8,56);
    label(c,'Job   ·   member declaration order',m,16);
    tile(c,11,38,w-22,165,'ink-2',.06,12);
    for(let i=0;i<4;i++){
      const name='FBLJ'[i],y=61+39*i;
      const state=past.includes('-'+name)?'released':past.includes('+'+name)?'live':past.includes('!'+name)?'threw':'pending';
      const ink={live:'one',released:'three',threw:'four',pending:'ink-3'}[state];
      const x=Math.min(79,w*.25);
      tag(c,['F  file','B  buffer','L  lock','J  job'][i],x,y,Math.min(104,w*.36),ink);
      ruleLine(c,[m-4,y],[m+8,y],ink,1.4);
      label(c,state,w-x,y,ink);
    }
    const a=m-(events.length-1)*g/2;
    events.forEach((ev,i)=>{
      const ink=i>=k?'ink-3':ev[0]==='+'?'one':ev[0]==='-'?'three':'four';
      tag(c,i>=k?'·':ev==='catch'?'C':ev,a+i*g,247,g-3,ink,29);
    });
    if(k)pointTo(c,[a+(k-1)*g,284],[a+(k-1)*g,267],'ink-2');
    label(c,'+ ready      ! throw      − destroy      C catch',m,307,'ink-2',11);
    return 'Event '+k+' of '+events.length+'. <b>'+ (past.join('  ')||'Start')+'</b>. '+(k===events.length?(stop==='ok'?'The complete job was destroyed before its members.':'Only completed owners were destroyed.'):'Predict the next event, then advance.');
  },{format:[String],action:(i,[n],[stop])=>setRange(fig,0,[Math.min(n+1,lifetime(stop).length),0,8][i])});
}
