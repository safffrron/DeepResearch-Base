import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {percent} from '../letters.js';
export function green(p,f){
  const light=.9*p+f*(1-p),post=.9*p/light;
  return {light,post,next:.75*post};
}
export default function(fig) {
  exhibit(fig,177,(c,w,h,[t,a])=>{
    const {light,post,next}=green(t/100,a/100);
    bar(c,w,24,'Prior',t/100,pct(t/100));
    bar(c,w,65,'Green',light,pct(light),'three');
    bar(c,w,106,'Given light',post,pct(post),'two');
    bar(c,w,147,'Next ready',next,pct(next),'one');
    return 'After seeing green and choosing Run, the chance of Ready next is <b>'+pct(next)+'</b>. The same lamp reading can leave different predictions.';
  },{format:[percent,percent]});
}
