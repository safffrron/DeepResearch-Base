// Follow one input in the same matrix as Figure 3. Transposing swaps the sensitive axes.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, pointTo, ruleLine, series, setRange, tag } from '../explore.js';

export function flight(t,degrees,reverse) {
  const a=degrees*Math.PI/180, u=Math.cos(a), v=Math.sin(a);
  const d=.9**t, b=5*t*d/.9;
  const x=d*u+(reverse?0:b*v), y=d*v+(reverse?b*u:0);
  return {u,v,x,y,gain:Math.hypot(x,y),ceiling:(Math.hypot(2*d,b)+b)/2};
}
export default function(fig) {
  const drag=handle(fig);
  exhibit(fig,w=>w>=495?298:470,(c,w,h,[a,k],[mode])=>{
    const wide=w>=495, rev=mode==='back', x=wide?w*.22:w/2, y=wide?132:109,R=69;
    const all=series(61,t=>flight(t,a,rev)),{u,v,gain,ceiling}=all[k];
    label(c,rev?'Terminal gradient':'Initial signal',x,17,'ink-strong',14);
    const dot=(p,q)=>[x+R*p,y-R*q];
    curve(c,series(129,i=>dot(Math.cos(i*Math.PI/64),Math.sin(i*Math.PI/64))),'ink-3',1.4);
    ruleLine(c,dot(-1.13,0),dot(1.13,0));ruleLine(c,dot(0,-1.13),dot(0,1.13));
    pointTo(c,[x,y],dot(u,v),'one',2);
    drag(c,dot(u,v),'one',(px,py)=>setRange(fig,0,Math.atan2(y-py,px-x)*180/Math.PI));
    label(c,'('+num(u,2)+', '+num(v,2)+')',x,y+92,'one',13);
    const left=wide?w*.45+22:28, right=w-17,top=wide?55:259,base=top+133;
    const X=t=>left+t*(right-left)/60, Y=g=>base-g*6.5, mid=(left+right)/2;
    label(c,'Length after each step',mid,top-32,'ink-strong',14);
    for (const g of [0,10,20]) {
      ruleLine(c,[left,Y(g)],[right,Y(g)],'panel-2');
      label(c,String(g),left-15,Y(g),'ink-3',11);
    }
    ruleLine(c,[left,Y(1)],[right,Y(1)],'three',1,true);
    for (const t of [0,15,30,45,60]) label(c,String(t),X(t),base+17,'ink-2',11);
    for(const [key,ink] of [['ceiling','two'],['gain','one']]){
      curve(c,all.map((s,i)=>[X(i),Y(s[key])]),ink,2);
      pin(c,X(k),Y(all[k][key]),ink,key==='ceiling'?5:3.4);
    }
    ruleLine(c,[X(k),top-7],[X(k),base],'ink-3',1,true);
    const cx=wide?mid:w/2, ty=wide?256:437;
    tag(c,'Yours  '+num(gain,2),cx-56,ty,105,'one');
    tag(c,'Max  '+num(ceiling,2),cx+56,ty,105,'two');
    const peak=all.reduce((m,o,t)=>o.gain>all[m].gain?t:m,0);
    return 'Your peak is <b>'+num(all[peak].gain,3)+'</b> at step '+peak+
      '. At step '+k+' the length is '+num(gain,4)+', against a worst case of '+num(ceiling,4)+'.';
  },{format:[x=>x+'°'],action:(i,values,[m])=>{
    if(i<2) setRange(fig,0,90*i);
    else {
      const t=values[1], alpha=Math.atan2(1.8,5*t)*90/Math.PI;
      setRange(fig,0,m==='back'?alpha:90-alpha);
    }
  }});
}
