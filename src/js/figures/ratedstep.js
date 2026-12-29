import { tile, ruleLine, curve, series, pin, handle, setRange } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { pow, power, step } from '../scaling.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,277,(c,w,h,[b,k,t])=>{
    const r=step(b,pow(k),t);
    const X = v=>20+(w-40)*Math.log(v/50)/Math.log(40), Y = p=>196-149*Math.min(p/2,1);
    centred(c,'Step time vs fraction of peak',w/2,14);
    tile(c,X(50),Y(2),w-40,Y(1)-Y(2),'four',.08,0);
    ruleLine(c,[X(50),Y(1)],[X(2000),Y(1)],'four',1,true);
    centred(c,'100%',w-39,Y(1)-11,'four');
    for (const [mass,ink] of [[r.mfu,'one'],[r.lower,'two']]) {
      curve(c,series(121,i=>{const ms=50*40**(i/120);return [X(ms),Y(mass*t/ms)];}),ink);
      pin(c,X(t),Y(mass),ink,4);
    }
    ruleLine(c,[X(t),38],[X(t),201],'ink-3',1,true);
    drag(c,[X(t),203],'ink-strong',x=>setRange(fig,2,50*40**((x-20)/(w-40))));
    for (const z of [50,200,500,2000]) centred(c,z+'',X(z),223);
    centred(c,'Square '+pct(r.mfu),w*.25,253,'one');
    centred(c,'Causal '+pct(r.lower),w*.75,253,'two');
    return '<b>'+Math.round(r.rate).toLocaleString('en-US')+' tokens/s</b> globally. Square '+pct(r.mfu)+', causal '+pct(r.lower)+'.'+(r.mfu>1?' Above peak under the square convention. Check timing, skipped work and units.':' Both counts use the same measured interval.');
  },{format:[String,power,String]});
}
