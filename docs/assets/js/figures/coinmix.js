import { num } from '../kit.js';
import { exhibit } from '../waymarks.js';
import { label, pin, ruleLine, series, tile, pointTo } from '../explore.js';

export function mix(k, t) {
  const p = .25 + t / 2, raw = k / 2 - .5;
  return { raw, fit: Math.max(0, Math.min(1, raw)), mass: [1,4,6,4,1][k] * p**k * (1-p)**(4-k) };
}

export default function(fig) {
  let bits = [0,0,0,0];
  exhibit(fig, 265, (c, w, h, [pct]) => {
    const k = bits.reduce((a,b) => a+b, 0), t = pct / 100, fit = mix(k,t);
    const x = i => 25 + i * (w - 50) / 4;
    bits.forEach((b,i) => {
      const u = (i + .5) * w / 4;
      pin(c,u,26,b ? 'one' : 'two',17);
      label(c,b ? 'H' : 'T',u,26,'paper',16);
    });
    label(c, 'Raw estimate for every possible deal', w / 2, 64);
    const heights = [0,0,0,0,0];
    series(16, m => {
      const vals = series(4,i => (m >> i) & 1), j = vals.reduce((a,b) => a+b);
      const y = 163 - heights[j]++ * 15;
      if (bits.every((v,i) => v === vals[i])) tile(c,x(j)-19,y-7,38,14,'ink-strong',.16,4);
      vals.forEach((b,i) => pin(c,x(j)+(i-1.5)*8,y,b ? 'one' : 'two',3));
    });
    tile(c,x(1),176,x(3)-x(1),25,'three',.15);
    ruleLine(c,[x(0),188],[x(4),188]);
    heights.forEach((_,i) => label(c,num(mix(i,t).raw,1),x(i),210,i===k?'ink-strong':'ink-2'));
    pin(c,x(k),188,'one',5);
    if (fit.raw !== fit.fit) pointTo(c,[x(k),230],[x(2*fit.fit+1),230],'four',2);
    label(c,'Allowed range 0 to 1',w/2,249,'three');
    const expected = heights.reduce((s,_,i)=>s+mix(i,t).mass*mix(i,t).fit,0);
    return k + ' heads. Raw <b>' + num(fit.raw,1) + '</b> → constrained <b>' + num(fit.fit,1) +
      '</b>. At θ = ' + num(t) + ', probability outside ' + num(100*(mix(0,t).mass+mix(4,t).mass),2) +
      '%. Average constrained estimate ' + num(expected,4) + ', bias ' + num(expected-t,4) + '.';
  }, {action(i) { if (i === 4) bits.fill(0); else bits[i] = 1 - bits[i]; }, format:[v=>num(v/100)]});
}
