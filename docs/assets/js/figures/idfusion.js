import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { series, label, ruleLine, tile, tag } from '../explore.js';

// Junction, exact word "turn", current, cosine with (1,0).
const cards=[['K17',1,0,.61],['K17',0,1,.91],['K71',0,1,.98],['K22',1,1,.79],['K18',0,1,.68]];
export function fuse(offset,budget){
  const rank=scores=>series(5,i=>i).sort((i,j)=>scores[j]-scores[i]||i-j);
  const lex=rank(cards.map(([id,term])=>2*(id==='K17')+term)),dense=rank(cards.map(r=>r[3]));
  const scores=cards.map((_,i)=>1/(offset+1+lex.indexOf(i))+1/(offset+1+dense.indexOf(i)));
  const order=rank(scores);
  return {ranks:[lex,dense,order],scores,found:[lex,dense,order].map(a=>a.slice(0,budget).includes(1))};
}
export default function(fig){
  let idx=1;
  exhibit(fig,315,(c,w,h,[offset,budget])=>{
    const r=fuse(offset,budget),x=j=>w*(j+.5)/3,y=i=>50+35*i;
    const name=i=>'ABCDE'[i];
    for(let col=0;col<2;col++){
      const a=r.ranks[col].indexOf(idx),b=r.ranks[col+1].indexOf(idx);
      ruleLine(c,[x(col)+22,y(a)],[x(col+1)-22,y(b)],'two',1.8);
    }
    r.ranks.forEach((rank,j)=>{
      label(c,['Lexical','Dense','Fused'][j],x(j),13);
      rank.forEach((item,i)=>{
        const ink=item===1?'three':idx===item?'two':'ink-2';
        tile(c,x(j)-23,y(i)-13,46,26,ink,i<budget?.22:.055);
        label(c,name(item),x(j),y(i),ink);
      });
      const v=y(budget-1)+17;
      ruleLine(c,[x(j)-29,v],[x(j)+29,v],'one',1.6,true);
      label(c,r.found[j]?'Found':'Missing',x(j),221,r.found[j]?'three':'four',11);
    });
    const [id,term,now,score]=cards[idx];
    tag(c,name(idx)+'  ·  '+id+'  ·  '+(now?'current':'archive'),w/2,256,201,idx===1?'three':'two');
    label(c,'Lexical '+(2*(id==='K17')+term)+'     Cosine '+num(score,2),w/2,293);
    return 'Offset '+offset+' · Keep '+budget+' · '+name(idx)+' ranks '+r.ranks.map(q=>q.indexOf(idx)+1).join(' / ')+' · Fused score <b>'+num(r.scores[idx],4)+'</b>. A date and ID check after fusion '+(r.found[2]?'can return B.':'must abstain.');
  },{action:i=>{idx=i===0?(idx+1)%5:1;}});
}
