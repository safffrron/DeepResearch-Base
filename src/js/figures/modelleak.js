import { series, tile, curve } from '../explore.js';
import { num } from '../kit.js';
import { exhibit, centred } from '../waymarks.js';
import { scaled } from '../press.js';
import { percent } from '../letters.js';
export function leak(e,g){
  const safe=1/(1-g),actual=1/(1-g*(1-e));
  return {safe,actual,gap:safe-actual,bound:g*e/(1-g)**2};
}
export default function(fig){
  const run = ()=>series(8,()=>series(50,Math.random));
  let draws=run();
  exhibit(fig,349,(c,w,h,[t,k])=>{
    const {safe,actual,gap,bound}=leak(t/100,k/100);
    const e=t/100, g=k/100, X=i=>19+(w-38)*i/49, Y=p=>264-128*p;
    const life=draws.map(row=>{const j=row.findIndex(v=>v<e);return j<0?50:j+1;});
    centred(c,'Eight runs   ·   first 50 payments',w/2,14);
    const d=(w-32)/50;
    life.forEach((end,j)=>{
      for(let i=0;i<50;i++) tile(c,16+i*d,35+10*j,d-.7,8,i<end?'two':'ink-3',i<end ? .82 : .08,1);
    });
    for(const [v,ink] of [[g,'one'],[g*(1-e),'two']]){
      curve(c,series(50,i=>[X(i),Y(v**i)]),ink,2);
    }
    centred(c,'1',X(0),279);centred(c,'50',X(49),279);
    centred(c,'Expected discounted payment',w/2,301);
    centred(c,'Safe '+num(safe),w*.25,328,'one');
    centred(c,'At risk '+num(actual),w*.75,328,'two');
    return life.filter(x=>x===50).length+' runs reach payment 50. Exact error <b>'+num(gap,3)+'</b>. Uniform error bound '+num(bound,3)+'. Scale of the full return '+num(safe,2)+'.';
  },{action:()=>{draws=run();},format:[percent,scaled]});
}
