import { label, wheel, series, pointTo, tile } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export function passed(p,t,f) {
  const good=p*t,bad=(1-p)*f;
  return {good,bad,precision:good/(good+bad)};
}
export default function(fig) {
  let draws = series(20, Math.random);
  exhibit(fig,317,(c,w,h,[v,a,b])=>{
    const {good,bad,precision}=passed(v/1000,a/100,b/1000);
    const show=v=>String(Math.round(100000*v));
    const x = w/2, radius = Math.min(51,w*.19);
    for (const [i,v,name] of [[0,good+bad,'Attempts'],[1,precision,'Passes']]) {
      const u = w*(i+.5)/2;
      label(c,name,u,21,'ink-strong',14);
      wheel(c,u,105,radius,[[v,'one'],[1-v,i?'two':'panel-2']]);
      label(c,pct(v),u,105,'one',w<290?11:13);
      label(c,i?'are correct':'pass',u,177,'ink-2');
    }
    pointTo(c,[x-12,105],[x+12,105]);
    const accepted = draws.filter(v=>v<precision).length;
    label(c,'A sample of 20 passes',x,215);
    draws.forEach((v,i)=>{
      const step = Math.min(24,(w-8)/10), u = x+(i%10-4.5)*step, y = 244+23*Math.floor(i/10);
      tile(c,u-9,y-10,18,20,v<precision?'one':'two',.16);
      label(c,v<precision?'✓':'×',u,y,v<precision?'one':'two',15);
    });
    label(c,accepted+' correct   ·   '+(20-accepted)+' false passes',x,297,'ink-strong');
    return 'In this sample '+accepted+' of 20 are correct. Per 100,000 attempts, about <b>'+show(good+bad)+'</b> pass (about '+show(good)+' correct and '+show(bad)+' wrong, rounded separately). Of those, <b>'+pct(1-precision)+'</b> are wrong.';
  },{action: () => { draws = series(20, Math.random); },format:[v=>pct(v/1000),percent,v=>pct(v/1000)]});
}
