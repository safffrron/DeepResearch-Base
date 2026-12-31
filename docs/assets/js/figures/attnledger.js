import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {label,tag} from '../explore.js';

const values=[1,3,-2,4],scores=[0,Math.log(2),-Math.log(2),Math.log(4)];
export function rebuild(n){
  const z=scores.slice(0,n).reduce((t,v)=>t+Math.exp(v),0);
  const lse=Math.log(z),p=scores.map((v,j)=>j<n?Math.exp(v-lse):0);
  const out=p.reduce((s,v,j)=>s+v*values[j],0);
  const ds=p.map((v,i)=>v*(values[i]-out));
  return {lse,p,out,ds};
}
export default function(fig){
  exhibit(fig,326,(c,w,h,[n],[stage])=>{
    const {lse,p,out,ds}=rebuild(n),m=w/2;
    label(c,'One causal query   ·   upstream gradient 1',m,16,'ink-2',11);
    tag(c,'O   '+num(out,3),w*.26,55,104,'one');
    tag(c,'L   '+num(lse,3),w*.74,55,104,'three');
    const d=Math.min(w*.236,110);
    for(const [j,t] of ['Scores','Probabilities','Score gradients'].entries()){
      label(c,t,m,98+77*j);
      for(let i=0;i<4;i++){
        const x=m+(i-1.5)*d,hidden=i>=n,shown=stage!=='saved'&&(j<2||stage==='grad');
        tag(c,hidden?'mask':shown?num([scores,p,ds][j][i],3):'·',x,132+77*j,d-4,hidden||!shown?'ink-3':j===2?'two':'one');
      }
    }
    return 'Saved output and row log normaliser. '+(stage==='grad'?'Gradient sum <b>'+num(ds.reduce((s,v)=>s+v,0),6)+'</b>. Masked keys contribute zero.':'Choose which intermediate to reconstruct. The unshown rows need no stored copy.');
  },{format:[String]});
}
