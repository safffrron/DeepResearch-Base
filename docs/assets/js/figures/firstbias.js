import { label, tag, pointTo, ruleLine, pin, handle } from '../explore.js';
import { exhibit } from '../waymarks.js';
import { pct, scaled } from '../press.js';
import { sigmoid } from '../letters.js';
import { rates } from '../counter.js';
export default function(fig) {
  const drag = handle(fig, 'Move the shared random draw');
  let draw = .5, repaint;
  exhibit(fig,274,(c,w,h,[a,b])=>{
    const [first,last]=rates(a/100,b/100);
    const m=(first+last)/2;
    const threshold = draw, base = sigmoid(a/100);
    for(const [j,rate] of [first,last].entries()){
      const y = 37+j*88, left = j===0?'A':'B', right = j===0?'B':'A';
      tag(c,left,w*.19,y,45,left==='A'?'one':'two');
      tag(c,right,w*.42,y,45,right==='A'?'one':'two');
      pointTo(c,[w*.54,y],[w*.67,y]);
      tag(c,threshold<rate?'A wins':'B wins',w*.826,y,w*.29,threshold<rate?'one':'two');
      label(c,'P(A) = '+pct(rate),w/2,y+34);
    }
    const X = v=>18+v*(w-36);
    ruleLine(c,[X(0),194],[X(1),194]);
    for(const [v,ink,y] of [[first,'one',188],[last,'two',200],[base,'three',194]]) pin(c,X(v),y,ink,5);
    drag(c,[X(draw),194],'ink-strong',x=>{draw=Math.max(0,Math.min(.999999,(x-18)/(w-36))); repaint();});
    label(c,'Same random draw   '+pct(draw),w/2,224);
    label(c,'Unbiased '+pct(base)+'     Mean '+pct(m),w/2,253,'three');
    return 'Draw '+pct(draw)+', first '+pct(first)+', last '+pct(last)+'. A '+(draw<first?'wins':'loses')+' when first and '+(draw<last?'wins':'loses')+' when last. With a common additive position effect, the mean of the two <b>log odds</b> recovers '+scaled(a)+'. The mean of the probabilities is '+pct(m)+'.';
  },{prepare:(_,refresh)=>{repaint=refresh;}, action:i=>{draw=i ? .5 : Math.random();}, format:[scaled,scaled]});
}
