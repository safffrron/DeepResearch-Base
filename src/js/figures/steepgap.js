import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { series, label, ruleLine, handle, setRange, curve, pin, tile } from '../explore.js';
import { randomFrom } from '../maze.js';

export function critic(x,mid){
  const u=Math.max(0,Math.min(1,8*(x-mid)+.5));
  return {price:-x-.5*u*u*(3-2*u),slope:1+24*u*(1-u)};
}
export const penalty=(mid,points)=>mean(points.map(x=>(critic(x,mid).slope-1)**2));
export default function(fig){
  const drag=handle(fig);
  let seed=0,probes=[.0625,.3125,.6875,.9375];
  exhibit(fig,307,(c,w,h,[v])=>{
    const mid=v/100, X=x=>14+(w-28)*x,Y=x=>32-75*x,G=x=>270-14*(x-1);
    const xs=series(321,i=>i/320),gp=penalty(mid,probes);
    tile(c,X(mid-.0625),26,(w-28)/8,257,'two',.1);
    label(c,'Price gap   1.5',w/2,12,'ink-strong');
    ruleLine(c,[X(0),Y(0)],[X(1),Y(-1)],'ink-3',1.6,true);
    curve(c,xs.map(x=>[X(x),Y(critic(x,mid).price)]),'one',2.5);
    label(c,'Slope magnitude',w/2,163);
    ruleLine(c,[X(0),G(1)],[X(1),G(1)],'ink-3',1,true);
    curve(c,xs.map(x=>[X(x),G(critic(x,mid).slope)]),'two',2.5);
    for(const x of probes){
      const z=critic(x,mid),ink=z.slope>1?'four':'three';
      ruleLine(c,[X(x),Y(z.price)],[X(x),G(z.slope)],ink,1,true);
      pin(c,X(x),Y(z.price),ink,4);pin(c,X(x),G(z.slope),ink,4);
    }
    drag(c,[X(mid),G(7)],'two',u=>setRange(fig,0,100*(u-14)/(w-28)));
    label(c,'0',14,293); label(c,'1',w-14,293);
    return 'Centre '+num(mid,2)+' · Four probes <b>'+num(gp,4)+'</b> · Uniform mean penalty <b>2.4000</b> · Largest slope <b>7</b>. '+(gp>0?'A probe caught the bend.':'All four missed the bend.');
  },{format:[x=>num(x/100,2)],action:(i,[v])=>{
    if(i===0){const r=randomFrom('probe '+ ++seed);probes=series(4,r);}
    if(i===1)probes[0]=v/100;
    if(i===2){probes=[.0625,.3125,.6875,.9375];setRange(fig,0,50);}
  }});
}
