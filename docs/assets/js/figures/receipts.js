import {exhibit} from '../waymarks.js';
import {label,pin,tile} from '../explore.js';

const names=['∅','A','B','AB'];
export function worlds(mode,nights){
  const initial=[{c:0,r:0}];
  for(let c=1;c<=3;c++)for(let r=mode==='loss'?0:3;r<=3;r++)initial.push({c,r});
  let live=initial;
  const same=(x,y,i)=>((x.c^y.c)&(3-i))===0&&((x.r^y.r)&i)===0;
  for(let n=0;n<nights;n++){
    live=live.filter(x=>[1,2].every(i=>live.some(y=>same(x,y,i)&&!(y.c&i))));
  }
  const possible=live.filter(x=>same(x,{c:3,r:3},1));
  return {initial,live,possible};
}
export default function(fig){
  exhibit(fig,280,(c,w,h,[],[mode,N])=>{
    const {initial,live,possible}=worlds(mode,+N),s=Math.min(54,(w-50)/4),x=w/2-1.5*s+13;
    label(c,'Who received the news?',w/2,15);
    for(let i=0;i<4;i++){
      label(c,names[i],x+i*s,43);
      label(c,names[i],x-s*.85,76+40*i);
    }
    for(const a of initial){
      const u=x+s*a.r,y=76+40*a.c,seen=possible.includes(a),alive=live.includes(a);
      tile(c,u-s/2+2,y-17,s-4,34,seen?'three':alive?'one':'ink-3',seen?.58:alive?.22:.07);
      if(!alive)label(c,'×',u,y,'four',16);
      if(seen)pin(c,u,y,'three',5);
    }
    label(c,'Rows   ·   cheating husbands',w/2,235);
    label(c,possible.length+' possible for A   /   '+live.length+' live',w/2,259,'three',13);
    return !possible.length?'This many quiet nights contradict A’s observations.':possible.every(a=>a.c&1)?'<b>A knows.</b> Every matching world includes her husband.':'A could still see '+possible.map(x=>'('+names[x.c]+', '+names[x.r]+')').join(' or ')+'.';
  });
}
