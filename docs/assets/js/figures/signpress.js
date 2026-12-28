import { num } from '../kit.js';
import { exhibit, seq, centred } from '../waymarks.js';
import { randomFrom } from '../maze.js';
import { boards, board, rule, pct } from '../press.js';

export function printBatch(seed, error, count=24) {
  const rand = randomFrom('printer-'+seed);
  return seq(count, () => {
    const [d,c,s] = boards[Math.floor(rand()*4)];
    return [d,c,rand()<error?-s:s];
  });
}
export default function (fig) {
  let seed=2, reveal=false;
  exhibit(fig,w=>w<450?318:240,(c,w,h,[rate])=>{
    const data=printBatch(seed,rate/100),cols=w<450?4:6,dy=(h-8)/(24/cols),dx=w/cols;
    data.forEach((b,i)=>{
      const x=dx*((i%cols)+.5),y=4+dy*(Math.floor(i/cols)+.5);
      board(c,b,x,y,Math.min(.32*dx,.47*dy));
      if (reveal && !rule(b)) centred(c,'×',x+.4*dx,y,'two',20);
    });
    return (reveal?'<b>'+data.filter(x=>!rule(x)).length+' of 24</b> have a wrong border. ':'Inspect the sheet, then mark the errors. ')+'In the long run expect '+num(24*rate/100,2)+' errors per sheet.';
  }, {format:[v=>pct(v/100)],action:i=>{if(i===0) seed++;else reveal=!reveal;}});
}
