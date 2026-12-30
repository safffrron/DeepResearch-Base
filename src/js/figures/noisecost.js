import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, label, ruleLine, handle, setRange, curve, pin, tag } from '../explore.js';

// Two candidate codes on an image of 16 real-valued pixels.
export function bill(sigma,beta,average){
  const multiplier=average?16:1;
  const bills=[4,1].map((sse,i)=>sse/(2*sigma**2)+8*Math.log(2*Math.PI*sigma**2)+2*i*beta*multiplier);
  return {bills,gain:bills[0]-bills[1],threshold:Math.sqrt(3/(4*beta*multiplier))};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,313,(c,w,h,[v],[mode,weight])=>{
    const sigma=v/100,beta=+weight,avg=mode==='avg',calc=x=>bill(x,beta,avg);
    const q=calc(sigma), left=18, x=u=>left+(w-36)*(u-.1)/1.4;
    label(c,'Cost per image  ·  nats',w/2,13);
    const range=series(141,i=>.1+i/100);
    const y=u=>216-167*(Math.asinh(u/10)+1.5)/5.5;
    ruleLine(c,[x(.1),y(0)],[x(1.5),y(0)],'ink-3',1,true);
    ['one','two'].forEach((ink,j)=>{
      curve(c,range.map(u=>[x(u),y(calc(u).bills[j])]),ink,2.4);
      pin(c,x(sigma),y(q.bills[j]),ink,4.5);
    });
    const crossing=x(q.threshold);
    ruleLine(c,[crossing,31],[crossing,224],'three',1.7,true);
    ruleLine(c,[x(sigma),30],[x(sigma),229],'ink-2',1);
    ruleLine(c,[left,229],[w-left,229]);
    drag(c,[x(sigma),229],'one',u=>setRange(fig,0,10+(u-left)*140/(w-36)));
    label(c,'0.10',left,247,'ink-2',11);label(c,'1.50',w-left,247,'ink-2',11);
    label(c,'Noise scale',w/2,247);
    tag(c,'Free  '+num(q.bills[0],2),w*.255,284,Math.min(148,w*.46));
    tag(c,'Code  '+num(q.bills[1],2),w*.745,284,Math.min(148,w*.46),'two');
    return 'Noise '+num(sigma,2)+' · Equal cost at <b>'+num(q.threshold,4)+'</b> · Effective rate weight '+beta*(avg?16:1)+' · <b>'+(q.gain>0?'Spend two nats':'Use the free code')+'</b> to save '+num(Math.abs(q.gain),3)+' nats on the objective.';
  },{format:[x=>num(x/100,2)]});
}
