import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar,scaled} from '../press.js';
import {machine,iterate,solve,improve,policySteps,backup,gap} from '../decisions.js';
export function certificate(g,n){
  const m=machine(),v=iterate(m,g,n),star=policySteps(m,g).at(-1).v;
  const residual=gap(backup(m,v,g),v),bound=residual/(1-g);
  const actual=gap(v,star),loss=gap(solve(m,improve(m,v,g),g),star);
  return {residual,bound,actual,loss};
}
export default function(fig){
  exhibit(fig,174,(c,w,h,[t,n])=>{
    const {residual,bound,actual,loss}=certificate(t/100,n);
    const scale=Math.max(bound,loss,1e-10);
    for(const [i,[label,v,ink]] of [['Residual',residual,'ink-3'],['Bound',bound,'two'],['Error',actual,'one'],['Policy loss',loss,'three']].entries()){
      bar(c,w,25+i*41,label,v/scale,num(v,4),ink);
    }
    return 'The residual guarantees value error at most <b>'+num(bound,5)+'</b>. The exact greedy policy loss is <b>'+num(loss,5)+'</b>.';
  },{format:[scaled,String]});
}
