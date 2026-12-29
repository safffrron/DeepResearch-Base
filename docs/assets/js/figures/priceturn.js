import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag } from '../explore.js';

export function bound(u){
  const price=Math.max(0,2-u);
  return {price,x:price-2,cost:price**2/2};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,334,(c,w,h,[base,test])=>{
    const a=base/10,u=test/10,origin=bound(a),{cost,x,price}=bound(u);
    const X=t=>18+(w-36)*t/4,Y=v=>161-v*55,estimate=t=>origin.cost-origin.price*(t-a);
    label(c,'Best loss as the wall moves',w/2,16,'ink-strong',14);
    for(let t=0;t<=4;t++)label(c,String(t),X(t),206,'ink-3',11);
    ruleLine(c,[X(0),Y(0)],[X(4),Y(0)]);ruleLine(c,[X(2),36],[X(2),189],'ink-3',1,true);
    c.save();c.beginPath();c.rect(6,30,w-12,161);c.clip();
    ruleLine(c,[X(0),Y(estimate(0))],[X(4),Y(estimate(4))],'two',1.8,true);
    curve(c,series(101,i=>[X(i/25),Y(bound(i/25).cost)]),'one',2.3);
    ruleLine(c,[X(u),Y(cost)],[X(u),Y(estimate(u))],'two',2);
    pin(c,X(a),Y(origin.cost),'two',5);c.restore();
    drag(c,[X(u),Y(cost)],'one',q=>setRange(fig,1,40*(q-18)/(w-36)));
    tag(c,'Linear   '+num(estimate(u),3),w/2-57,241,109,'two');
    tag(c,'Actual   '+num(cost,3),w/2+57,241,109,'one');
    label(c,'New price   '+num(price,2),w/2,278,'ink-strong',14);
    label(c,u===2?'Wall tight, price zero':u>2?'Wall slack':'Wall tight, price positive',w/2,307,'three');
    return 'At u = '+num(a,1)+' the price is '+num(origin.price,1)+'. At u = '+num(u,1)+' the optimum is x = '+num(x,1)+
      '. The tangent underestimates the value by <b>'+num(Math.max(0,cost-estimate(u)),3)+'</b>.';
  },{format:[a=>num(a/10,1),u=>num(u/10,1)],action:(i,[,u])=>i===0?setRange(fig,0,u):setRange(fig,1,[0,1,20,32][i])});
}
