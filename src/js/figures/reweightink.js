import { label, curve, series, ruleLine, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { pct, scaled } from '../press.js';
import { percent } from '../letters.js';
import { preference } from '../ledger.js';
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,276,(c,w,h,[v,k,t])=>{
    const g=v/100,f=k/100,b=t/100,r=preference(g,f,b);
    const X=x=>23+(w-46)*(x+3)/6, Y=p=>191-147*p;
    for(const t of [0,.5,1]) ruleLine(c,[X(-3),Y(t)],[X(3),Y(t)],'panel-2',1.5);
    label(c,'Probability of the first action',w/2,18);
    ruleLine(c,[X(-3),Y(f)],[X(3),Y(f)],'ink-3',1.35,true);
    for(const [name,ink] of [['vote','one'],['prob','three']]){
      curve(c,series(201,i=>{const x=i*.03-3;return [X(x),Y(preference(x,f,b)[name])];}),ink);
      pin(c,X(g),Y(r[name]),ink,4.5);
    }
    ruleLine(c,[X(g),42],[X(g),201],'ink-2',1,true);
    drag(c,[X(g),202],'ink-strong',x=>setRange(fig,0,600*(x-23)/(w-46)-300));
    label(c,'−3',24,224);label(c,'Reward gap',w/2,224);label(c,'3',w-24,224);
    label(c,'Vote '+pct(r.vote),w*.25,255,'one');
    label(c,'Policy '+pct(r.prob),w*.75,255,'three');
    return 'Vote '+pct(r.vote)+', reference '+pct(f)+'. The reward adds <b>'+num(g/b,3)+'</b> to the reference log odds. New policy mass '+pct(r.prob)+'.';
  },{format:[scaled,percent,scaled]});
}
