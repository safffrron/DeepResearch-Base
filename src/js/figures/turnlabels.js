import {color,num} from '../kit.js';
import {centred,exhibit} from '../waymarks.js';
import {stroke} from '../press.js';
export const costs=[0,.3,1.4,.4,.8,.1,.1,.7,.05];
export function labels(mode) {return costs.map((_,i)=>i>=({all:1,right:7,late:8})[mode]);}
export default function(fig) {
  exhibit(fig,w=>w<460?303:223,(c,w,h,[],[mode])=>{
    const tokens=['start','user','blue','left','ask','end','reply','left','end'];
    const active=labels(mode),cols=w<460?3:5;
    tokens.forEach((v,i)=>{
      const b=(w-8)/cols,x=4+(i%cols+.5)*b,y=39+Math.floor(i/cols)*82;
      c.fillStyle=color(active[i]?'one':'panel-2');c.beginPath();c.roundRect(x-b*.45,y-14,.9*b,28,5);c.fill();
      centred(c,v,x,y,active[i]?'paper':'ink-2');
      centred(c,i?(active[i]?num(costs[i],2):'visible'):'context',x,y+29,'ink-2',11);
    });
    const total=costs.reduce((s,v,i)=>s+(active[i]?v:0),0);
    centred(c,'Cost at the token being predicted',w/2,h-19);
    return 'Scored targets <b>'+active.filter(Boolean).length+'</b>, total <b>'+num(total,2)+'</b> nats. '+(active[7]?'The answer word is supervised.':'No direct training signal for the answer word.');
  });
}
