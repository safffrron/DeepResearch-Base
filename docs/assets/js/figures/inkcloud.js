import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {randomFrom} from '../maze.js';
import {label,series,ruleLine,pin,curve,tile,handle,setRange} from '../explore.js';

const decide=b=>b<=.26?'Amber':b>=.74?'Blue':'Inspect';
const ink=d=>d==='Blue'?'one':d==='Amber'?'two':'three';
export function cloud(n,b){
  const earn=d=>d==='Blue'?b:d==='Amber'?1-b:.74;
  let v=0,right=0;
  const law=series(n+1,k=>{
    let mass=b**k*(1-b)**(n-k);
    for(let j=1;j<=k;j++)mass*=(n-j+1)/j;
    const d=decide(k/n);
    v+=mass*earn(d);
    if(Math.abs(earn(d)-earn(decide(b)))<1e-12)right+=mass;
    return {k,mass,d};
  });
  return {law,v,right,exact:earn(decide(b)),both:1-b**n-(1-b)**n};
}
export default function(fig){
  const drag=handle(fig);
  let seed=0;
  exhibit(fig,340,(c,w,h,[n,prior])=>{
    const b=prior/100,{law,v,right,exact,both}=cloud(n,b);
    const rng=randomFrom('ink '+seed),dots=series(n,()=>rng()<b);
    const k=dots.filter(Boolean).length,d=law[k].d,x=t=>23+(w-46)*t;
    const gap=Math.min(22,(w-32)/16);
    label(c,'Draw '+(seed+1)+'    ·    '+k+' blue out of '+n,w/2,15);
    dots.forEach((a,j)=>{
      const count=Math.min(16,n-16*Math.floor(j/16));
      pin(c,w/2+(j%16-(count-1)/2)*gap,40+Math.floor(j/16)*21,a?'one':'two',Math.min(7,gap*.39));
    });
    label(c,'This clerk chooses '+d,w/2,88,ink(d));
    ruleLine(c,[12,109],[w-12,109],'ink-3',.7);
    label(c,'All possible samples of size '+n,w/2,130);
    const peak=Math.max(...law.map(a=>a.mass)),y=p=>234-75*p/peak;
    for(const a of law){
      const u=x(a.k/n),t=y(a.mass);
      ruleLine(c,[u,234],[u,t],ink(a.d),1.25);
      pin(c,u,t,ink(a.d),Math.min(4,(w-46)/n*.39));
    }
    const u=x(k/n),v0=y(law[k].mass);
    curve(c,series(33,j=>[u+8*Math.cos(Math.PI*j/16),v0+8*Math.sin(Math.PI*j/16)]),'ink-strong',1.4);
    for(const [left,end,t] of [[0,.26,'Amber'],[.26,.74,'Inspect'],[.74,1,'Blue']]){
      tile(c,x(left),247,x(end)-x(left),26,ink(t),.13);
      label(c,t,x((left+end)/2),260,ink(t),11);
    }
    ruleLine(c,[23,295],[w-23,295]);
    drag(c,[x(b),295],'one',u=>setRange(fig,1,(u-23)*100/(w-46)));
    label(c,'True prior   '+num(b,2)+'   ·   '+decide(b),w/2,322);
    return 'Both inks present '+num(100*both,1)+'%. Optimal decision '+num(100*right,1)+'%. Average return <b>'+num(v,4)+'</b> versus '+num(exact,4)+' exactly. Loss <b>'+num(exact-v,4)+'</b>.';
  },{format:[String,v=>num(v/100)],action:i=>{seed=i?0:seed+1;}});
}
