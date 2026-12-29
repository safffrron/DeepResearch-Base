import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { curve, handle, label, pin, ruleLine, series, setRange, tag, tile } from '../explore.js';

// X is uniform with weight 1−p, with an optional atom of mass p at 1/2.
export function windowTest(p,h,v){
  const continuous=(1-p)*2*h,prob=p+continuous;
  const trueMass=p*.25+continuous*(.25+h*h/3);
  const change=p*(v-.25);
  return {prob,trueMass,change,truth:trueMass/prob,proposed:(trueMass+change)/prob};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,334,(c,w,h,[raw,j],[law])=>{
    const p=+law,v=raw/100,d=2**(-j);
    const {prob,truth,proposed,change}=windowTest(p,d,v);
    const X=x=>26+(w-45)*x,Y=t=>206-162*t;
    label(c,'Change one prediction',w/2,16,'ink-strong',14);
    tile(c,X(.5-d),Y(1.04),X(.5+d)-X(.5-d),Y(0)-Y(1.04),'one',.15);
    for(const t of [0,.25,.5,.75,1]){
      ruleLine(c,[X(0),Y(t)],[X(1),Y(t)],'panel-2');
      label(c,String(t),12,Y(t),'ink-3',10);
    }
    for(const t of [0,.5,1])label(c,String(t),X(t),224,'ink-3',11);
    curve(c,series(141,i=>[X(i/140),Y((i/140)**2)]),'one',2);
    if(p)ruleLine(c,[X(.5),Y(0)],[X(.5),Y(1)],'two',2,true);
    pin(c,X(.5),Y(.25),'one',5);pin(c,X(.5),Y(.25),'panel',3.4);
    drag(c,[X(.5),Y(v)],'two',(_,y)=>setRange(fig,0,100*(206-y)/162));
    tag(c,'True  '+num(truth,4),w/2-57,259,110,'one');
    tag(c,'Guess  '+num(proposed,4),w/2+57,259,110,'two');
    label(c,Math.abs(change)<1e-12?'All event tests still pass':'The selected interval detects it',w/2,304,Math.abs(change)<1e-12?'three':'four',13);
    return 'Window probability '+num(prob,6)+'. Change in its unnormalised integral <b>'+num(change,5)+'</b>. '+
      (p?'The point itself carries probability 0.1.':'A point has zero probability here. Even this window cannot detect the edit.');
  },{format:[n=>num(n/100,2),k=>'1/'+2**k],action:(i,[,j])=>{
    if(i<2)setRange(fig,0,i===0?25:90);
    else setRange(fig,1,i===2?Math.min(j+1,12):1);
  }});
}
