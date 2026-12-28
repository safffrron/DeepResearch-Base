import {num} from '../kit.js';
import {exhibit} from '../waymarks.js';
import {bar,scaled} from '../press.js';
export function decisions(z,g){
  const first=g*Math.max(.6,z),tryNew=first>.7;
  return {first,tryNew,actual:tryNew?(z>.6?0:.6*g):.7};
}
export default function(fig){
  exhibit(fig,157,(c,w,h,[z,k])=>{
    const r=decisions(z/100,k/100);
    [.7,r.first,r.actual].forEach((v,i)=>bar(c,w,28+49*i,['Safe','Backup','Earned'][i],v/Math.max(1,r.first),num(v,3),['ink-3','one','two'][i]));
    return 'Take <b>'+(r.tryNew?'the second state':'the certain fee')+'</b>. True shortfall '+num(.7-r.actual,3)+'. The second state’s observed action still fits its data exactly.';
  },{format:[scaled,scaled]});
}
