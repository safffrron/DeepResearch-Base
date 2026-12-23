// A permutation test. The numbers stay where they are, and only their labels are dealt out anew.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { boxes, mean, studentTails } from '../chance.js';

const N = 16, HALF = 8, TOP = 10, KEEP = 10000, FAR = 4;
/** The difference of the averages, second group minus first, if the numbers in `first` (16 flags) are the first group. */
export const gap = (x, first) => { let a = 0, b = 0; for (let i = 0; i < x.length; i++) if (first[i]) a += x[i]; else b += x[i]; return (b - a) / (x.length / 2); };
/** The p-value from all possible ways to deal out the labels. */
export function exact(x, seen) { let all = 0, far = 0; const total = x.reduce((s, v) => s + v, 0), step = (i, left, sum) => { if (!left) { all++; if (Math.abs((total - 2 * sum) / HALF) >= Math.abs(seen) - 1e-9) far++; return; } for (let j = i; j <= N - left; j++) step(j + 1, left - 1, sum + x[j]); }; step(0, HALF, 0); return [far / all, all]; }
/** The p-value of the two-sample t-test. */
export function tTest(a, b) { const m = mean(a), n = mean(b), s = (a.reduce((q, v) => q + (v - m) ** 2, 0) + b.reduce((q, v) => q + (v - n) ** 2, 0)) / (a.length + b.length - 2); return studentTails((n - m) / Math.sqrt(s * (1 / a.length + 1 / b.length)), a.length + b.length - 2); }
const deal = () => { const f = new Uint8Array(N); for (let left = HALF, i = 0; i < N; i++) if (Math.random() < left / (N - i)) { f[i] = 1; left--; } return f; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many, back] = fig.querySelectorAll('.fig-controls > .button'), own = Uint8Array.from({ length: N }, (_, i) => +(i < HALF));
  let x = [2.4, 3.3, 3.9, 4.4, 4.9, 5.3, 6.2, 7.1, 3.7, 5.0, 5.6, 6.1, 6.7, 7.3, 8.0, 8.8], labels = own, all = [], g = [0, 0, 1, 1]; const X = (v) => g[0] + (v / TOP) * g[2], Y = (i) => (labels[i] ? 40 : 86);
  const points = x.map((_, i) => ({ name: `Number ${i + 1}, ${i < HALF ? 'first' : 'second'} group`, at: () => [X(x[i]), Y(i)], move(px) { x[i] = clamp(((px - g[0]) / g[2]) * TOP, 0.1, TOP - 0.1); redraw(); } })), add = (k) => { for (let i = 0; i < k; i++) all.push(deal()); all = all.slice(-KEEP); labels = k === 1 ? all[all.length - 1] : labels; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [10, 0, w - 20, h]; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), seen = gap(x, own), now = gap(x, labels), truth = labels === own;
    say(c, truth ? 'The two groups, with the true labels' : 'The same numbers, with shuffled labels', 0, 9, { ink: 'ink-2', size: 13 }); [1, 0].forEach((l) => { const y = l ? 40 : 86, m = mean(x.filter((_, i) => labels[i] === l)); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], y], [g[0] + g[2], y]); c.strokeStyle = l ? blue : amber; c.lineWidth = 3; line(c, [X(m), y - 15], [X(m), y + 15]); }); points.forEach((p, i) => grip(c, p.at(), i < HALF ? blue : amber, p.focused));
    // the difference of the averages for all shuffles so far
    const top = 122, foot = h - 24, diffs = all.map((f) => gap(x, f)), B = 64, count = boxes(diffs, -FAR, FAR, B), high = Math.max(...count, 5), U = (v) => g[0] + ((v + FAR) / (2 * FAR)) * g[2], step = g[2] / B, H = (k) => foot - (k / high) * (foot - top - 22); say(c, `The difference of the averages in ${all.length.toLocaleString('en')} ${all.length === 1 ? 'shuffle' : 'shuffles'}`, 0, top, { ink: 'ink-2', size: 13 });
    count.forEach((k, i) => { if (!k) return; const v = -FAR + ((i + 0.5) * 2 * FAR) / B, out2 = Math.abs(v) >= Math.abs(seen); c.fillStyle = out2 ? color('four') : color('three'); c.globalAlpha = out2 ? 0.85 : 0.5; c.fillRect(U(-FAR) + i * step + 0.4, H(k), step - 0.8, foot - H(k)); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], foot], [g[0] + g[2], foot]); for (let v = -4; v <= 4; v += 2) say(c, num(v, 0), clamp(U(v), g[0] + 6, g[0] + g[2] - 4), h - 9, { align: 'center' });
    const at = clamp(seen, -FAR, FAR); c.strokeStyle = ink; c.lineWidth = 2.25; line(c, [U(at), foot], [U(at), top + 18]); if (!truth) { c.fillStyle = ink; const q = U(clamp(now, -FAR, FAR)); c.beginPath(); c.moveTo(q, foot); c.lineTo(q - 5, foot - 10); c.lineTo(q + 5, foot - 10); c.fill(); }
    const far = diffs.filter((v) => Math.abs(v) >= Math.abs(seen) - 1e-9).length, [p, ways] = exact(x, seen), t = tTest(x.slice(0, HALF), x.slice(HALF)); out.innerHTML = `${truth ? `The averages differ by <b>${num(seen)}</b>.` : `With these labels the averages differ by <b>${num(now)}</b>, with the true ones by ${num(seen)}.`} ${all.length ? `${far.toLocaleString('en')} of ${all.length.toLocaleString('en')} shuffles are at least as far out, so <i>p</i> = <b>${num((1 + far) / (all.length + 1), 3)}</b>. ` : ''}All ${ways.toLocaleString('en')} ways to deal out the labels give ${num(p, 3)}, and the t-test says ${num(t, 3)}.`;
  }, () => 380);
  handles(canvas, points); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); back.addEventListener('click', () => { labels = own; redraw(); }); redraw();
}
