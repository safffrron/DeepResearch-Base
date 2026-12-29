import { label, ribbon, tile } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export function support(r,k,a,b) {
  const available=r*k,grounded=available*a;
  return {available,grounded,guess:(1-available)*b};
}
export default function(fig) {
  exhibit(fig,273,(c,w,h,[r,k,a,b])=>{
    const u=support(r/100,k/100,a/100,b/100);
    const d = 122, x = w*.32, y = w*.65, end = w-13;
    const kept = d*u.available, found = d*r/100, yes = d*u.grounded, lucky = d*u.guess;
    label(c,'Found',x,16); label(c,'Kept',y,16);
    label(c,pct(r/100),x,35,'one'); label(c,pct(u.available),y,35,'one');
    ribbon(c,12,58,x,54,found,'one');
    ribbon(c,12,58+found,x,67+found,d-found,'ink-3',.22);
    ribbon(c,x,54,y,51,kept,'one');
    ribbon(c,x,54+kept,y,70+kept,found-kept,'ink-3',.3);
    ribbon(c,x,67+found,y,70+found,d-found,'ink-3',.22);
    ribbon(c,y,51,end,46,yes,'three',.8);
    ribbon(c,y,70+kept,end,54+yes,lucky,'two',.8);
    ribbon(c,y,51+yes,end,75+yes+lucky,kept-yes,'ink-3',.22);
    ribbon(c,y,70+kept+lucky,end,75+kept+lucky,d-kept-lucky,'ink-3',.22);
    for (const [z,v] of [[46,yes],[54+yes,lucky]]) tile(c,end,z,5,v,z===46?'three':'two');
    label(c,'Supported '+pct(u.grounded),w*.25,225,'three',w<300?11:12);
    label(c,'Lucky '+pct(u.guess),w*.75,225,'two');
    label(c,'Wrong '+pct(Math.max(0,1-u.grounded-u.guess)),w/2,252);
    return 'Evidence in context '+pct(u.available)+'. Right with evidence <b>'+pct(u.grounded)+'</b>. Right overall <b>'+pct(u.grounded+u.guess)+'</b>. '+(u.grounded+u.guess?'Of correct answers, '+pct(u.guess/(u.grounded+u.guess))+' lacked the required passage.':'No correct answers.');
  },{format:[percent,percent,percent,percent]});
}
