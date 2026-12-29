import { label, series, ruleLine, curve, pin, handle, setRange } from '../explore.js';
import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { scaled } from '../press.js';
import { machine, iterate, solve, improve, policySteps, backup, gap } from '../decisions.js';
export function certificate(g,n){
  const m=machine(),v=iterate(m,g,n),star=policySteps(m,g).at(-1).v;
  const residual=gap(backup(m,v,g),v),bound=residual/(1-g);
  const actual=gap(v,star),loss=gap(solve(m,improve(m,v,g),g),star);
  return {residual,bound,actual,loss};
}
export default function(fig){
  const drag = handle(fig);
  let history, discount;
  exhibit(fig,279,(c,w,h,[t,n])=>{
    const {residual,bound,actual,loss}=certificate(t/100,n);
    if (discount!==t) {
      discount=t;
      history=series(101,j=>certificate(t/100,j));
    }
    const X = i=>21+(w-42)*i/100, Y = x=>176-137*Math.log1p(x)/Math.log1p(history[0].bound);
    label(c,'Error over 100 sweeps',w/2,16);
    ruleLine(c,[X(0),176],[X(100),176]);
    for(const [j,key,title,ink] of [[0,'bound','Bound','two'],[1,'actual','Error','one'],[2,'residual','Residual','ink-3'],[3,'loss','Policy loss','three']]){
      curve(c,history.map((r,i)=>[X(i),Y(r[key])]),ink,2);
      pin(c,X(n),Y(history[n][key]),ink,3);
      label(c,title+' '+num(history[n][key],3),w*(.25+(j%2)*.5),229+26*Math.floor(j/2),ink,w<285?11:12);
    }
    ruleLine(c,[X(n),35],[X(n),193],'ink-3',1,true);
    drag(c,[X(n),193],'ink-strong',x=>setRange(fig,1,100*(x-21)/(w-42)));
    return 'Residual '+num(residual,5)+', actual error '+num(actual,5)+'. The residual guarantees value error at most <b>'+num(bound,5)+'</b>. The exact greedy policy loss is <b>'+num(loss,5)+'</b>.';
  },{action:(i,[,n])=>setRange(fig,1,i?0:n+1),format:[scaled,String]});
}
