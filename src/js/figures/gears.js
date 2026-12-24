// A short interval on a number line is carried on by one function after the other, and stretched by each slope.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';

const sigma = (t) => 1 / (1 + Math.exp(-t)), S = { f: sigma, d: (t) => sigma(t) * (1 - sigma(t)), name: 'σ' }, bent = (up, down, shift) => ({ f: (t) => (t > 0 ? up : down) * t + shift, d: (t) => (t > 0 ? up : down), name: '' });
export const CHAINS = {
  square: { steps: [{ f: (t) => t * t, d: (t) => 2 * t, name: 't^2' }, { f: Math.sin, d: Math.cos, name: 'sin t' }], view: [-1.4, 5], from: [0, 2.2], start: 0.8, r: 0.12, names: ['x', 'u', 'y'] },
  sigmoid: { steps: [S, S, S], view: [-4.2, 4.2], from: [-4, 4], start: 0.4, r: 0.35, names: ['x', 'u', 'v', 'y'] },
  relu: { steps: [bent(1.6, 0.3, -0.5), bent(1.6, 0.3, 0.3), bent(1.6, 0.3, -0.6)], view: [-3.2, 6.2], from: [-1.8, 1.8], start: 1, r: 0.12, names: ['x', 'u', 'v', 'y'] },
};
/** The values and the slopes along a chain, beginning with x. */
export function run(steps, x) { const values = [x], slopes = []; for (const s of steps) { slopes.push(s.d(values.at(-1))); values.push(s.f(values.at(-1))); } return { values, slopes, whole: slopes.reduce((a, b) => a * b, 1) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'square', x = CHAINS.square.start, X = null, U = null; const top = 34;
  const point = { name: 'The point on the first line', at: () => (X ? [X(x), top] : [-999, -999]), move(px) { const K = CHAINS[kind]; x = clamp(U(px), ...K.from); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = CHAINS[kind], [v0, v1] = K.view, m = K.steps.length, W = w - 34, gap = (h - top - 22) / m, Y = (i) => top + i * gap, blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'); X = (v) => 24 + ((v - v0) / (v1 - v0)) * (W - 14); U = (p) => v0 + ((p - 24) / (W - 14)) * (v1 - v0);
    const go = (t) => run(K.steps, t).values, R = run(K.steps, x), list = Array.from({ length: 23 }, (_, i) => go(K.from[0] + ((K.from[1] - K.from[0]) * i) / 22)); c.lineWidth = 1; c.strokeStyle = soft; for (const v of list) for (let i = 0; i < m; i++) line(c, [X(v[i]), Y(i)], [X(v[i + 1]), Y(i + 1)]);
    const parts = 24, edge = Array.from({ length: parts + 1 }, (_, i) => go(x - K.r + (2 * K.r * i) / parts)); c.fillStyle = blue; c.globalAlpha = 0.4; for (let i = 0; i < m; i++) { const lo = Math.min(...edge.map((e) => e[i])), hi = Math.max(...edge.map((e) => e[i])), lo2 = Math.min(...edge.map((e) => e[i + 1])), hi2 = Math.max(...edge.map((e) => e[i + 1])), flip = R.slopes[i] < 0; c.beginPath(); c.moveTo(X(lo), Y(i)); c.lineTo(X(hi), Y(i)); c.lineTo(X(flip ? lo2 : hi2), Y(i + 1)); c.lineTo(X(flip ? hi2 : lo2), Y(i + 1)); c.fill(); } c.globalAlpha = 1;
    for (let i = 0; i <= m; i++) { c.strokeStyle = grey; c.lineWidth = 1.25; line(c, [X(v0), Y(i)], [X(v1), Y(i)]); for (let v = Math.ceil(v0); v <= v1; v++) { line(c, [X(v), Y(i) - 3], [X(v), Y(i) + 3]); if (i === 0 || i === m) say(c, String(v).replace('-', '\u2212'), X(v), i ? Y(i) + 14 : Y(0) - 16, { align: 'center', size: 11 }); } const lo = Math.min(...edge.map((e) => e[i])), hi = Math.max(...edge.map((e) => e[i])); c.strokeStyle = blue; c.lineWidth = 6; line(c, [X(lo), Y(i)], [Math.max(X(hi), X(lo) + 1.2), Y(i)]); math(c, K.names[i], 0, Y(i), { size: 16 }); if (i) { c.beginPath(); c.arc(X(R.values[i]), Y(i), 3.5, 0, 7); c.fillStyle = ink; c.fill(); } if (i < m) say(c, `slope ${num(R.slopes[i], Math.abs(R.slopes[i]) < 0.1 ? 3 : 2)}`, w - 2, Y(i) + gap / 2, { align: 'right', ink: 'ink-2', size: 13 }); }
    grip(c, point.at(), blue, point.focused); const small = Math.abs(R.whole) < 0.1; out.innerHTML = `The slopes are ${R.slopes.map((s) => num(s, Math.abs(s) < 0.1 ? 3 : 2)).join(' \u00b7 ')} = <b>${num(R.whole, small ? 4 : 2)}</b>. ${Math.abs(R.whole) < 1e-9 ? 'At this point the whole is flat.' : Math.abs(R.whole) > 1 ? `So a tiny step at the beginning becomes ${num(Math.abs(R.whole), 2)} times as long${R.whole < 0 ? ', and turns round' : ''}.` : `So of a tiny step at the beginning only ${num(100 * Math.abs(R.whole), small ? 1 : 0)}% is left${R.whole < 0 ? ', and it turns round' : ''}.`}`;
  }, () => 300);
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; x = CHAINS[v].start; redraw(); }); withMath(redraw); redraw();
}
