// The quantile chooses the FIRST x at which the CDF reaches u.
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, setRange, tag } from '../explore.js';

export const quantile=(u,a)=>u<=1/3?0:a+3*u-1;
export const cdf=(x,a)=>x<0?0:Math.min(1,(1+Math.max(x-a,0))/3);
export function sample(k,a){
  let seed=7727,zeros=0,mean=0,inside=0;
  const dots=[];
  for(let i=0;i<k;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const u=(seed+.5)/4294967296,x=quantile(u,a);
    zeros+=Number(x===0);inside+=Number(x>0&&x<=a);mean+=x/k;
    if(i<72)dots.push([x,i]);
  }
  return {zeros,mean,inside,dots};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,367,(c,w,h,[raw],[fee,n])=>{
    const a=+fee,k=+n,u=raw/300,q=quantile(u,a),X=x=>42+(w-62)*x/3,Y=t=>190-143*t;
    const {zeros,inside,mean,dots}=sample(k,a);
    label(c,'Stop at the first crossing',w/2,16,'ink-strong',14);
    for(const t of [0,1/3,1])label(c,t===1/3?'⅓':String(t),13,Y(t),'ink-2',12);
    ruleLine(c,[X(0),Y(0)],[X(3),Y(0)]);
    ruleLine(c,[X(0),Y(0)],[X(0),Y(1/3)],'two',2,true);
    curve(c,[[X(0),Y(1/3)],[X(a),Y(1/3)],[X(a+2),Y(1)],[X(3),Y(1)]],'one',2.3);
    pin(c,X(0),Y(1/3),'one',4);
    ruleLine(c,[X(3),Y(u)],[X(q),Y(u)],'ink-3',1,true);
    ruleLine(c,[X(0),Y(u)],[X(q),Y(u)],'two',2);
    ruleLine(c,[X(q),Y(u)],[X(q),Y(0)],'two',1.6,true);
    pin(c,X(q),Y(0),'two',5);
    drag(c,[X(0),Y(u)],'two',(_,y)=>setRange(fig,0,300*(190-y)/143));
    for(let j=0;j<=3;j++)label(c,String(j),X(j),208,'ink-3',11);
    for(const [x,i] of dots)pin(c,X(x),228+6.3*(i%8),x===0?'two':'one',2.6);
    label(c,'First '+dots.length+' draws   ·   rows wrap',w/2,297,'ink-2',12);
    tag(c,'Q(u)  '+num(q,3),w/2-57,336,109,'two');
    tag(c,'Zeros  '+num(100*zeros/k,1)+'%',w/2+57,336,109,'one');
    return 'u = '+num(u,5)+', Q(u) = <b>'+num(q,4)+'</b>, F(Q(u)) = '+num(cdf(q,a),5)+'. In '+k+' seeded draws there are '+
      zeros+' exact zeros'+(a?', '+inside+' in the gap':'')+' and a mean of '+num(mean,4)+'.';
  },{format:[v=>v===100?'⅓':num(v/300,4)],action:i=>setRange(fig,0,[99,100,101][i])});
}
