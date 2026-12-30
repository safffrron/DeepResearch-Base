import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, tag, pointTo, tile } from '../explore.js';

export function game(mode,p){
  const base=mode==='fixed'?0:.5,second=mode==='conditional'?p:base;
  const paths=[[1-base,0],[1-second,second-base]];
  return {base,second,paths,phi:[(2-base-second)/2,(second-base)/2]};
}
export default function(fig){
  let shown=2;
  exhibit(fig,327,(c,w,h,[u],[mode])=>{
    const p=u/100,{base,second,paths,phi}=game(mode,p);
    const x=w/2,d=Math.min(w*.26,129);
    label(c,'No feature · '+num(base),x,16);
    for(const j of [0,1]){
      const cx=x+(j?d:-d),ink=shown===2||shown===j?(j?'two':'one'):'ink-3';
      pointTo(c,[x+(j?15:-15),33],[cx,85],ink);
      tag(c,(j?'X₂':'X₁')+' only · '+num(j?second:1),cx,106,Math.min(w*.46,112),ink);
      pointTo(c,[cx,126],[x+(j?15:-15),184],ink);
      label(c,'+'+num(paths[j][j]),cx,46,ink);
      label(c,'+'+num(paths[j][1-j]),cx,167,ink);
    }
    label(c,'Both known · 1.00',x,202);
    for(const j of [0,1]){
      const z=x+(j?d:-d),v=(shown===2?phi:paths[shown])[j];
      tile(c,z-44,231,88,50,j?'two':'one',.12,7);
      label(c,j?'Copy X₂':'Used X₁',z,244);
      label(c,num(v,3),z,266,j?'two':'one',15);
    }
    label(c,shown===2?'Average over both orders':shown?'X₂ arrives first':'X₁ arrives first',x,305);
    return 'Prediction 1. Baseline '+num(base)+'. Total credit <b>'+num(1-base)+'</b>. '+
      'Average credit to the unused copy <b>'+num(phi[1],3)+'</b>.';
  },{format:[u=>u+'%'],action(i){shown=i;}});
}
