import {exhibit} from '../waymarks.js';
import {bar,pct} from '../press.js';
import {percent} from '../letters.js';
export function support(r,k,a,b) {
  const available=r*k,grounded=available*a;
  return {available,grounded,guess:(1-available)*b};
}
export default function(fig) {
  exhibit(fig,198,(c,w,h,[r,k,a,b])=>{
    const u=support(r/100,k/100,a/100,b/100);
    bar(c,w,23,'Retrieved',r/100,pct(r/100),'ink-3');
    bar(c,w,59,'In context',u.available,pct(u.available));
    bar(c,w,95,'Supported',u.grounded,pct(u.grounded),'three');
    bar(c,w,131,'Lucky',u.guess,pct(u.guess),'two');
    bar(c,w,167,'Correct',u.grounded+u.guess,pct(u.grounded+u.guess));
    return 'Right with evidence <b>'+pct(u.grounded)+'</b>. Right overall <b>'+pct(u.grounded+u.guess)+'</b>. '+(u.grounded+u.guess?'Of correct answers, '+pct(u.guess/(u.grounded+u.guess))+' lacked the required passage.':'No correct answers.');
  },{format:[percent,percent,percent,percent]});
}
