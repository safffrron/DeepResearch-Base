import { ruleLine, tag, label, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { scaled } from '../press.js';
export function decisions(z,g){
  const first=g*Math.max(.6,z),tryNew=first>.7;
  return {first,tryNew,actual:tryNew?(z>.6?0:.6*g):.7};
}
export default function(fig){
  const drag = handle(fig);
  exhibit(fig,308,(c,w,h,[z,k])=>{
    const r=decisions(z/100,k/100);
    const u=w*.23,v=w*.69, newWins=z>60;
    for (const [x,active] of [[u,!r.tryNew],[v,r.tryNew]])
      ruleLine(c,[w/2,26],[x,69],active?'one':'ink-3',active?3:1,!active);
    tag(c,'Start',w/2,22,70,'ink-2');
    tag(c,'Fee 0.70',u,81,w*.36,r.tryNew?'ink-2':'one');
    tag(c,'Backup '+num(r.first,2),v,81,w*.48,r.tryNew?'one':'ink-2');
    for(const [j,txt,real] of [[0,'Log 0.60',.6],[1,'New '+num(z/100),0]]){
      const x=w*(j ? .81 : .43), active=r.tryNew && newWins===!!j;
      ruleLine(c,[v,97],[x,143],active?'one':'ink-3',active?3:1,!active);
      tag(c,txt,x,155,w*.37,active?'one':'ink-2');
      label(c,'Pays '+real,x,189,j?'two':'ink-2');
    }
    label(c,'Actually earned   '+num(r.actual,2),w/2,225,'ink-strong',15);
    const X=x=>20+(w-40)*(x+100)/400;
    ruleLine(c,[X(-100),262],[X(300),262]);
    drag(c,[X(z),262],'two',x=>setRange(fig,0,400*(x-20)/(w-40)-100));
    label(c,'Unlogged estimate   '+num(z/100),w/2,288,'two');
    return 'Backup '+num(r.first,3)+', earned '+num(r.actual,3)+'. Take <b>'+(r.tryNew?'the second state':'the certain fee')+'</b>. True shortfall '+num(.7-r.actual,3)+'. The second state’s observed action still fits its data exactly.';
  },{format:[scaled,scaled]});
}
