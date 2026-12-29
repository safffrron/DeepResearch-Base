import { num } from '../kit.js';
import { bell } from '../waves.js';
import { exhibit, mean } from '../waymarks.js';
import { label, series, tile, ruleLine, pin, tag } from '../explore.js';

export function stream(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) + .5) / 4294967296;
}
export function table(rng, held = {}, future = 'both') {
  const a = future === 'items' ? held.a : series(5, () => 3 * bell(rng));
  const b = future === 'seeds' ? held.b : series(20, () => 4 * bell(rng));
  const data = series(100, k => 2 + a[Math.floor(k / 20)] + b[k % 20] + 2 * bell(rng));
  return { a, b, data };
}
export const sample = table(stream(737));
export const truth = (future, t = sample) =>
  2 + (future === 'items' ? mean(t.a) : future === 'seeds' ? mean(t.b) : 0);
export const variance = future => .04 + (future === 'items' ? 0 : 1.8) + (future === 'seeds' ? 0 : .8);

export function draw(rng, method, ids) {
  const pick = n => Math.floor(rng() * n);
  if (method === 'cells') {
    for (let k = 0; k < 100; k++) ids[k] = pick(100);
    return;
  }
  for (let j = 0; j < 20; j++) ids[j] = method === 'seeds' ? j : pick(20);
  // Read the shared columns before overwriting the first row.
  for (let i = 4; i >= 0; i--) {
    const offset = 20 * (method === 'items' ? i : pick(5));
    for (let j = 0; j < 20; j++) ids[20 * i + j] = offset + ids[j];
  }
}
export function interval(t, method, rng) {
  const ids = new Uint8Array(100), stars = new Float64Array(399);
  for (let k = 0; k < stars.length; k++) {
    draw(rng, method, ids);
    let sum = 0;
    for (let j = 0; j < 100; j++) sum += t.data[ids[j]];
    stars[k] = sum / 100;
  }
  stars.sort();
  return [stars[9], stars[389]];
}
export function coverage(future, method) {
  const studies = stream(144), boot = stream(217), target = truth(future);
  return series(300, () => {
    const t = table(studies, sample, future);
    const [lo, hi] = interval(t, method, boot);
    return lo <= target && target <= hi;
  });
}

export default function(fig) {
  const sets = new Map(), ranges = new Map();
  let round = 0;
  exhibit(fig, 369, (c, w, h, _, [future, method]) => {
    const key = future + method, hits = sets.get(key);
    const t = truth(future), avg = mean(sample.data);
    if (!ranges.has(method)) ranges.set(method, interval(sample, method, stream(197)));
    const [low, high] = ranges.get(method);
    const ids = new Uint8Array(100), counts = new Uint8Array(100);
    draw(stream(999 + round), method, ids);
    for (const k of ids) counts[k]++;
    const pitch = (w - 20) / 20;
    label(c, '5 seeds × 20 questions  ·  draw ' + (round + 1), w / 2, 15);
    sample.data.forEach((d, k) => {
      const x = 10 + k % 20 * pitch, y = 33 + Math.floor(k / 20) * 23;
      const ink = d >= 0 ? 'one' : 'two';
      tile(c, x, y, pitch - 1.5, 20, ink, counts[k] ? .25 + .55 * Math.min(Math.abs(d) / 10, 1) : .045);
      if (counts[k]) label(c, counts[k], x + (pitch - 1.5) / 2, y + 10, 'ink-strong', 10);
    });
    label(c, '− difference', w * .25, 161, 'two');
    label(c, '+ difference', w * .75, 161, 'one');
    const x = a => 22 + (w - 44) * (a + 6) / 16;
    const ink = low <= t && high >= t ? 'three' : 'four';
    ruleLine(c, [x(-6), 210], [x(10), 210]);
    ruleLine(c, [x(low), 210], [x(high), 210], ink, 5);
    pin(c, x(avg), 210, 'ink-strong', 4);
    ruleLine(c, [x(t), 194], [x(t), 221], 'ink-strong', 1.6, true);
    label(c, 'Target ' + num(t, 2), x(t), 184);
    for (const a of [-6, -2, 2, 6, 10]) label(c, a, x(a), 229);
    if (!hits) tag(c, 'Run 300 studies to test coverage', w / 2, 296, 213, 'one', 46);
    else {
      const step = Math.min((w - 30) / 30, 12);
      hits.forEach((hit, k) => tile(c, w / 2 + (k % 30 - 15) * step, 272 + 9 * Math.floor(k / 30), step - 1.7, 7, hit ? 'three' : 'four', .84));
      label(c, hits.filter(Boolean).length + ' cover  ·  ' + hits.filter(x => !x).length + ' miss', w / 2, 254);
    }
    return 'Mean ' + num(avg, 2) + ' · pictured draw ' + num(mean(Array.from(ids, k => sample.data[k])), 2) +
      '. 95% percentile interval <b>[' + num(low, 2) + ', ' + num(high, 2) + ']</b>. Target ' + num(t, 2) +
      ', true SE ' + num(Math.sqrt(variance(future)), 2) + '. ' +
      (hits ? 'Coverage <b>' + num(hits.filter(Boolean).length / 3, 1) + '%</b>.' : 'Coverage has yet to be measured for this choice.');
  }, {action(i, _, [future, method]) {
    if (!i) round++;
    else if (!sets.has(future + method)) sets.set(future + method, coverage(future, method));
  }});
}
