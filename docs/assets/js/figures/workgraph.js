import {num,arrow,color} from '../kit.js';
import {exhibit,centred} from '../waymarks.js';
import {bar,spot,pct} from '../press.js';
import {percent} from '../letters.js';
import {machine,actionNames} from '../decisions.js';
export default function(fig) {
  exhibit(fig,242,(c,w,h,[t,d],[s,a])=>{
    const [r,p]=machine(t/100,d)[s][a],x=w/2;
    centred(c,+s?'Worn':'Ready',x,13);
    spot(c,x,36,'one',7);
    centred(c,actionNames[s][a]+', reward '+num(r,0),x,62);
    for(const [j,v] of [p,1-p].entries()){
      const u=w*(j ? .76 : .24),ink=j?'two':'three';
      if(v>0)arrow(c,[x,77],[u,129],color(ink),{width:1+4*v});
      spot(c,u,135,ink,7);
      centred(c,j?'Worn':'Ready',u,156,ink);
    }
    bar(c,w,190,'Ready',p,pct(p),'three');
    bar(c,w,222,'Worn',1-p,pct(1-p),'two');
    return 'Reward on this step <b>'+num(r,0)+'</b>. '+(+s===0&&+a===0?'Wear can change the next state.':p?'The next state is Ready.':'The next state is Worn.');
  },{format:[percent,String]});
}
