import { num } from '../kit.js';
import { centred,exhibit } from '../waymarks.js';
import { path,spot,stroke,pct } from '../press.js';
import { table } from '../oracle-table.js';

export default function(fig) {
  exhibit(fig,232,(c,w,h,[k],[which])=>{
    const col=Number(which),calls=2**k,errors=col===2, frac=col===4;
    const tr=v=>errors?Math.log10(v):v;
    const lo=errors?-4:0,hi=errors?1:frac ? .75 : 2.2;
    const x=n=>39+(w-57)*(Math.log2(n)-1)/6,y=v=>197-175*(v-lo)/(hi-lo);
    const lab=v=>errors?'10^'+v:frac?pct(v):num(v,1);
    const ticks=errors?[-4,-3,-2,-1,0,1]:frac?[0,.25,.5,.75]:[0,.55,1.1,1.65,2.2];
    ticks.forEach(v=>{
      centred(c,lab(v),17,y(v),'ink-2',10);
      stroke(c,[x(2),y(v)],[x(128),y(v)],'panel-2',1.6);
    });
    for(let i=1;i<=7;i++) centred(c,String(2**i),x(2**i),219,i===k?'ink-strong':'ink-3');
    const methods=[['ddim','one','DDIM'],['euler','two','Euler'],['heun','three','Heun']];
    const out=[];
    for(const [method,ink,name] of methods) {
      const sub=table.filter(r=>r[1]===method),v=sub.find(r=>r[0]===calls)[col];
      path(c,sub.map(r=>[x(r[0]),y(tr(r[col]))]),ink);
      spot(c,x(calls),y(tr(v)),ink,4);
      out.push(name+' <b>'+(frac?pct(v):num(v,5))+'</b>');
    }
    return calls+' calls. '+out.join(', ')+'.';
  },{format:[k=>String(2**k)]});
}
