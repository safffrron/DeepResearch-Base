import { ruleLine, tag, pin, tile } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
import { nextAnswer } from '../counter.js';
export default function(fig) {
  exhibit(fig,288,(c,w,h,[p,a,b])=>{
    const v=nextAnswer(p/100,a/100,b/100);
    const root = [w/2,16];
    for(const [j,name,prob,chance,ink] of [[0,'A',p/100,a/100,'one'],[1,'B',1-p/100,b/100,'two']]){
      const x = w*(.25+.5*j);
      ruleLine(c,root,[x,73],ink,1+prob*8);
      for (const sign of [-1,1]) {
        const u = x+sign*w*.119, valid = sign===-1, mass = prob*(valid?chance:1-chance);
        ruleLine(c,[x,77],[u,143],valid?ink:'ink-3',1+mass*10,!valid);
        tag(c,valid?'✓':'×',u,148,35,valid?ink:'ink-2',26);
        centred(c,pct(mass),u,176,valid?ink:'ink-2');
      }
      tile(c,x-36,57,72,32,'panel');
      tag(c,name+'  '+pct(prob),x,73,72,ink);
    }
    pin(c,...root,'ink-strong',5);
    centred(c,'Among valid strings, how many start A?',w/2,212,'ink-strong',w<275?11:12);
    centred(c,'Local mask',w*.25,242);
    centred(c,'Conditioning',w*.75,242);
    centred(c,pct(v.masked),w*.25,264,'one',16);
    centred(c,pct(v.conditional),w*.75,264,'three',16);
    return 'Starts with A after masking '+pct(v.masked)+', given validity '+pct(v.conditional)+'. Unconstrained validity <b>'+pct(v.accept)+'</b>. Both first tokens have legal continuations. Masking later can change their relative frequency among valid replies.';
  },{format:[percent,percent,percent]});
}
