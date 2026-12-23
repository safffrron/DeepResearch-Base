// Two groups that can't be compared, until everybody gets the weight one over the chance of being where they are.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 260, EFFECT = 2, HI = 10;
export const people = (random = Math.random) => Array.from({ length: N }, () => ({ x: clamp(5 + 1.9 * normal(random), 0.2, 9.8), u: random(), e: normal(random), j: random() }));
export const score = (x, k) => 1 / (1 + Math.exp(-k * (x - 5)));
/** The groups, the weights, both estimates and the effective numbers of people. */
export function compare(P, k) { const T = P.map((p) => +(p.u < score(p.x, k))), y = P.map((p, i) => 1 + 0.8 * p.x + EFFECT * T[i] + 0.8 * p.e), w = P.map((p, i) => 1 / (T[i] ? score(p.x, k) : 1 - score(p.x, k))), side = (t, f) => { let s = 0, a = 0, q = 0; P.forEach((_, i) => { if (T[i] === t) { s += f(i); a += f(i) * y[i]; q += f(i) ** 2; } }); return [a / s, (s * s) / q, s]; }, raw = [0, 1].map((t) => side(t, () => 1)), fair = [0, 1].map((t) => side(t, (i) => w[i])); return { T, w, raw: raw[1][0] - raw[0][0], fair: fair[1][0] - fair[0][0], n: raw.map((r) => r[2]), left: fair.map((r) => r[1]), sum: fair.map((r) => r[2]) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let k = 0.8, how = 'raw', P = people(randomFrom('reweigh 3'));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const g = [10, 0, w - 20, h], ink = color('ink-strong'), grey = color('ink-3'), shade = [color('one'), color('two')], X = (x) => g[0] + (x / HI) * g[2], C = compare(P, k), on = how === 'weighed', rows = [170, 84];
    [1, 0].forEach((t) => { const y0 = rows[t], y1 = y0 - 62; say(c, t ? 'With the assistant' : 'Without it', 0, y1 - 13, { ink: 'ink-2', size: 13 }); P.forEach((p, i) => { if (C.T[i] !== t) return; const r = on ? clamp(2.5 * Math.sqrt((C.w[i] * N) / (C.sum[t] * 2)), 1.6, 15) : 3.2; c.beginPath(); c.arc(X(p.x), y1 + 6 + p.j * 50, r, 0, 7); c.fillStyle = shade[t]; c.globalAlpha = 0.5; c.fill(); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], y0 + 1], [g[0] + g[2], y0 + 1]); });
    // how X is distributed in the two groups, and in the whole population
    const top = 206, foot = h - 24, dens = (f) => { const v = Array.from({ length: 121 }, (_, q) => { const x = (HI * q) / 120; let s = 0, a = 0; P.forEach((p, i) => { const m = f(i); s += m; a += m * bell((x - p.x) / 0.62) / 0.62; }); return a / s; }); return v; }, D = [0, 1].map((t) => dens((i) => (C.T[i] === t ? (on ? C.w[i] : 1) : 0))), all = dens(() => 1), high = Math.max(...D.flat(), ...all) * 1.05, V = (v) => foot - (v / high) * (foot - top - 6), draw = (d) => { c.beginPath(); d.forEach((v, q) => c[q ? 'lineTo' : 'moveTo'](X((HI * q) / 120), V(v))); }; say(c, 'How busy the people in the two groups are', 0, top - 8, { ink: 'ink-2', size: 13 }); D.forEach((d, t) => { draw(d); c.lineTo(X(HI), foot); c.lineTo(X(0), foot); c.fillStyle = shade[t]; c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 1; draw(d); c.strokeStyle = shade[t]; c.lineWidth = 2.5; c.stroke(); }); draw(all); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], foot], [g[0] + g[2], foot]); say(c, 'less busy', g[0], h - 9); say(c, 'busier', g[0] + g[2], h - 9, { align: 'right' });
    out.innerHTML = on ? `Weighed, the difference is <b>${num(C.fair)}</b>, and the true effect is 2. The ${C.n[1]} people with the assistant now count like <b>${Math.round(C.left[1])}</b>, and the ${C.n[0]} others like ${Math.round(C.left[0])}.` : `As they are, the ${C.n[1]} people with the assistant finish <b>${num(C.raw)}</b> documents more than the ${C.n[0]} others. The true effect is 2.`;
  }, () => 380);
  slider($('.slider', fig), (v) => { k = v / 20; redraw(); }, (v) => num(v / 20)); choices($('.seg', fig), how, (v) => { how = v; redraw(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { P = people(); redraw(); });
}
