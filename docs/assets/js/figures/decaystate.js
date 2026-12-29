import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {stroke,plot,path} from '../press.js';
import {percent} from '../letters.js';
export function impulse(r,n,k,g){
  const a=[1],b=[1];
  for(let t=1;t<=n;t++){a.push(a.at(-1)*r);b.push(b.at(-1)*(t===k?g:r));}
  return [a,b];
}
export default function(fig){
  exhibit(fig,188,(c,w,h,[r,n,k,g])=>{
    const [a,b]=impulse(r/100,n,k,g/100);
    const {x,y}=plot(c,w,h,[0,n,0,1],'input','step '+n);
    if(k<=n)stroke(c,[x(k),y(0)],[x(k),y(1)],'ink-3',1,true);
    for(const v of [a,b])path(c,v.map((u,i)=>[x(i),y(u)]),v===a?'one':'two',v===a?3:1.7);
    return 'At step '+n+' the fixed state is <b>'+num(a[n],5)+'</b>, the gated state <b>'+num(b[n],5)+'</b>. '+(k>n?'The gate is still ahead.':'The dashed line marks the gate.');
  },{format:[percent,String,String,percent]});
}
