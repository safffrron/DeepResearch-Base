import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { stroke, spot, plot, scaled } from '../press.js';
export default function(fig) {
  exhibit(fig,209,(c,w,h,[k,s],[measure])=>{
    const t=k/100, l=s/100;
    const {x,y,trace}=plot(c,w,h,[-2,2,0,4],'−2','+2');
    const f=u=>measure==='penalty'?Math.abs(u)+u*u/(4*l):Math.abs(u);
    if(measure==='js'){
      for(const v of [-2,2]) stroke(c,[x(v),y(1)],[x(0),y(1)],'two',2);
      spot(c,x(0),y(1),'two',4);spot(c,x(0),y(1),'panel',2);
      spot(c,x(0),y(0),'two',3);
    } else trace(f,'one');
    const value=measure==='js'?+(t!==0):f(t);
    spot(c,x(t),y(value),'ink-strong',5);
    return 'Separation <b>'+num(Math.abs(t))+'</b>. '+(measure==='js'?'Jensen–Shannon divergence <b>'+value+'</b> bits.':measure==='penalty'?'Best penalised value <b>'+num(value,3)+'</b>. A maximising line has slope magnitude <b>'+num(1+Math.abs(t)/(2*l),3)+'</b>.':'Transport cost <b>'+num(value)+'</b>.');
  },{format:[scaled,scaled]});
}
