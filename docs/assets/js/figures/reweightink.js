import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar,pct,scaled} from '../press.js';
import {percent} from '../letters.js';
import {preference} from '../ledger.js';
export default function(fig){
  exhibit(fig,166,(c,w,h,[v,k,t])=>{
    const g=v/100,f=k/100,b=t/100,r=preference(g,f,b);
    [f,r.vote,r.prob].forEach((u,i)=>bar(c,w,29+52*i,['Reference','Vote','Policy'][i],u,pct(u),['ink-3','one','three'][i]));
    return 'The reward adds <b>'+num(g/b,3)+'</b> to the reference log odds. New policy mass '+pct(r.prob)+'.';
  },{format:[scaled,percent,scaled]});
}
