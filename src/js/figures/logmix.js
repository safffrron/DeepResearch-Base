import { series, tile, tag, ruleLine } from '../explore.js';
import { exhibit, centred } from '../waymarks.js';
import { pct } from '../press.js';
import { percent } from '../letters.js';
export const leak=(r,p)=>1-(1-p)**(r-1);
export default function(fig) {
  let draws = series(30, Math.random);
  exhibit(fig,257,(c,w,h,[r,k],[mode])=>{
    const p=k/100, group=mode==='family';
    const prob = group ? 0 : leak(r, p);
    const train = draws.slice(1,r).map(v => !group && v < p);
    const count = train.filter(Boolean).length;
    const dx = Math.min(36, (w - 18) / 10);
    centred(c, 'TRAIN   ·   ' + count + ' relatives', w/2, 13, count ? 'one' : 'ink-2');
    centred(c, 'TEST   ·   ' + (r-count) + ' copies', w/2, 239, 'two');
    ruleLine(c, [8,123], [w-8,123], 'ink-3', 1, true);
    let top = 0, bottom = 0;
    for (let i = 0; i < r; i++) {
      const seen = i && train[i-1], j = seen ? top++ : bottom++;
      const x = w/2 + (j%10-4.5)*dx, y = (seen ? 44 : 151) + 29*Math.floor(j/10);
      const ink = !i ? 'two' : seen ? 'one' : 'ink-3';
      tile(c,x-9,y-12,18,24,ink,.2);
      for (const z of [-6,-2,2]) ruleLine(c,[x-5,y+z],[x+(z===2?1:5),y+z],ink,1.5);
      if (!i) ruleLine(c,[x-7,y+9],[x+7,y+9],ink,2);
    }
    tag(c, count ? 'Leaked' : 'Unseen', w/2,123,87,count?'one':'three',23);
    return 'This split sends <b>'+count+'</b> relatives to training. Given that the amber copy is in test, the chance of at least one relative in training is <b>'+pct(prob)+'</b>.';
  },{action: () => { draws = series(30, Math.random); }, format:[String,percent]});
}
