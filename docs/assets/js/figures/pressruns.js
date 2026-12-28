import { num, say } from '../kit.js';
import { exhibit, seq } from '../waymarks.js';
import { after, metrics } from './fourplates.js';
import { path, plot, spot, scaled, pct } from '../press.js';

export function run(a,beta,steps) {
  const values=[a];
  for(let i=0;i<steps;i++) values.push(after(values[i],beta));
  return values;
}
export default function(fig) {
  exhibit(fig,242,(c,w,h,[b,start,step],[mode])=>{
    const beta=b/100, {x,y}=plot(c,w,h,[0,80,0,1],'Start','80 updates');
    const pick=t=>mode==='a'?t:metrics(t).bad;
    const runs=[.1,.5,.9,start/100].map(a=>run(a,beta,80));
    runs.forEach((a,i)=>{
      path(c,seq(81,k=>[x(k),y(pick(a[k]))]),i===3?'one':'ink-3',i===3?2.5:1);
    });
    const a=runs[3][step], {d,r,bad}=metrics(a);
    spot(c,x(step),y(pick(a)),'two',5);
    say(c,mode==='a'?'Strength':'Error fraction',w/2,9,{align:'center',ink:'ink-2'});
    return 'After '+step+' updates, <b>a = '+num(a,4)+'</b>. Weighted cost <b>'+num(d+beta*r,4)+'</b> bits. Best possible '+num(Math.min(3,2*beta),2)+'. Wrong borders <b>'+pct(bad)+'</b>.';
  },{format:[scaled,scaled,String]});
}
