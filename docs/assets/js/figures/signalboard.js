import { label, tile, tag, pointTo, ruleLine, handle, setRange } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export function green(p,f){
  const light=.9*p+f*(1-p),post=.9*p/light;
  return {light,post,next:.75*post};
}
export default function(fig) {
  const drag = handle(fig);
  exhibit(fig,282,(c,w,h,[t,a])=>{
    const {light,post,next}=green(t/100,a/100);
    const x = 28, width = w-56, ht = 133, split = width*t/100, y = 45;
    label(c,'Ready '+t+'%',w*.25,18,'one');
    label(c,'Worn '+(100-t)+'%',w*.75,18,'two');
    for (const [left,size,rate,ink] of [[x,split,.9,'one'],[x+split,width-split,a/100,'two']]){
      tile(c,left,y,size,ht,ink,.12,0);
      tile(c,left,y,size,ht*rate,ink,.79,0);
      if(size>48 && ht*rate>22) label(c,Math.round(rate*100)+'%',left+size/2,y+ht*rate/2,'paper');
    }
    ruleLine(c,[x+split,y-7],[x+split,y+ht+7],'ink-strong',1.4);
    drag(c,[x+split,y+ht],'ink-strong',u=>setRange(fig,0,(u-x)*100/width));
    label(c,'Lamp green   '+pct(light),w/2,207,'three');
    tag(c,'Ready '+pct(post),w*.25,247,w*.44,'one');
    pointTo(c,[w*.46,247],[w*.54,247]);
    tag(c,'Next '+pct(next),w*.75,247,w*.40,'three');
    return 'Green '+pct(light)+', ready given green '+pct(post)+'. After seeing green and choosing Run, the chance of Ready next is <b>'+pct(next)+'</b>. The same lamp reading can leave different predictions.';
  },{format:[percent,percent]});
}
