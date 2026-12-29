import { tag, pointTo, ruleLine, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
export const onestep=(p,v,a,terminal)=>p+a*(1+(terminal?0:.9*v)-p);
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,246,(c,w,h,[v,a],[mode])=>{
    const t=mode==='end',q=u=>onestep(5,u,a/100,t);
    const target=t?1:1+.9*v, X=z=>20+(w-40)*z/20;
    tag(c,'Now  5',w*.19,29,w*.30,'one');
    pointTo(c,[w*.35,29],[w*.65,29]);
    centred(c,'+1',w/2,14);
    tag(c,t?'End':'Next  '+v,w*.81,29,w*.30,t?'ink-2':'two');
    centred(c,t?'Terminal · no continuation':'Log ended · keep continuation',w/2,66);
    ruleLine(c,[X(0),105],[X(20),105]);
    drag(c,[X(v),105],'two',x=>setRange(fig,0,20*(x-20)/(w-40)));
    centred(c,'Next estimate   '+v,w/2,132,'two');
    ruleLine(c,[X(0),192],[X(20),192]);
    ruleLine(c,[X(5),192],[X(target),192],'ink-3',2,true);
    pin(c,X(target),192,'two',5);
    pointTo(c,[X(5),192],[X(q(v)),192],'one',3);
    pin(c,X(5),192,'ink-strong',3.5);
    centred(c,'5  →  '+num(q(v),2)+'    ·    target '+num(target),w/2,165);
    centred(c,'Update covers '+a+'% of the gap',w/2,222,'one');
    return 'Old estimate 5. Target <b>'+num(target)+'</b>. Error '+num(target-5)+'. New estimate <b>'+num(q(v),3)+'</b>.';
  },{format:[String,scaled]});
}
