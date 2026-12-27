// What big O means: from some n on, the ratio of two functions stays between two lines. The reader places the lines.

import { $, choices, color, handles, line, math, onCanvas, say, withMath } from '../kit.js';

/** f(n) divided by n². */
export const ratio = { sum: (n) => 3 + 40 / n + 500 / (n * n), log: (n) => (20 * Math.log2(n)) / n, padded: (n) => (2 ** Math.ceil(Math.log2(n) - 1e-12) / n) ** 2, cube: (n) => n / 200 };
/** Between which numbers the ratio stays for all n from `a` on. */
export const range = { sum: (a) => [3, ratio.sum(a)], log: (a) => [0, ratio.log(Math.max(a, Math.E))], padded: () => [1, 4], cube: (a) => [ratio.cube(a), Infinity] };
export const judge = (kind, a, low, high) => { const [p, q] = range[kind](a); return { upper: q <= high * (1 + 1e-9), lower: p >= low * (1 - 1e-9) }; };
/** Rounds to two digits that count. */
export const two = (v) => Number(v.toPrecision(2));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), text = { sum: '3n² + 40n + 500', log: '20 n log₂ n', padded: 'the square of n, rounded up to a power of 2', cube: 'n³/200' }; let kind = 'sum', a = 10, low = 2, high = 8, box = [44, 12, 500, 240], redraw = () => {};
  const X = (n) => box[0] + (Math.log10(n) / 5) * box[2], Y = (r) => box[1] + ((3 - Math.log10(r)) / 5) * box[3], N = (x) => 10 ** Math.min(4.7, Math.max(0, ((x - box[0]) / box[2]) * 5)), R = (y) => 10 ** Math.min(2.9, Math.max(-1.9, 3 - ((y - box[1]) / box[3]) * 5)), big = (v) => v.toLocaleString('en-US'), place = (v) => String(two(v));
  const points = [{ name: 'The upper line', at: () => [box[0] + box[2] - 16, Y(high)], move(x, y) { high = Math.max(two(R(y)), low); redraw(); } }, { name: 'The lower line', at: () => [box[0] + box[2] - 16, Y(low)], move(x, y) { low = Math.min(two(R(y)), high); redraw(); } }, { name: 'The place from which on it has to hold', at: () => [X(a), box[1] + box[3]], move(x) { a = Math.max(1, Math.round(two(N(x)))); redraw(); } }];
  redraw = onCanvas(canvas, (c, w, h) => {
    box = [38, 12, w - 44, h - 48]; const [x0, y0, W, H] = box; c.lineWidth = 1;
    for (let e = 0; e <= 5; e++) { c.strokeStyle = color('panel-2'); line(c, [X(10 ** e), y0], [X(10 ** e), y0 + H]); if (w >= 560 || e % 2 === 0) say(c, big(10 ** e), Math.min(X(10 ** e), w - 22), y0 + H + 22, { size: 11, align: e ? 'center' : 'left' }); }
    for (let e = -2; e <= 3; e++) { c.strokeStyle = color('panel-2'); line(c, [x0, Y(10 ** e)], [x0 + W, Y(10 ** e)]); say(c, big(10 ** e), x0 - 6, Y(10 ** e), { size: 11, align: 'right' }); }
    c.fillStyle = color('three'); c.globalAlpha = 0.13; c.fillRect(X(a), Y(high), x0 + W - X(a), Y(low) - Y(high)); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.rect(...box); c.clip(); let last = null; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let i = 0; i <= W * 2; i++) { const n = 10 ** ((i / (W * 2)) * 5), r = ratio[kind](n), p = [X(n), Y(Math.min(1e6, Math.max(1e-6, r)))]; if (last) { c.strokeStyle = color(n < a ? 'ink-3' : r > high * 1.0001 || r < low * 0.9999 ? 'four' : 'one'); line(c, last, p); } last = p; } c.restore();
    for (const [v, name] of [[high, 'c_2'], [low, 'c_1']]) { c.strokeStyle = color('two'); c.lineWidth = 2; line(c, [X(a), Y(v)], [x0 + W, Y(v)]); math(c, name, x0 + W - 42, Y(v) + (v === high ? -13 : 14), { size: 16 }); }
    c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [X(a), y0], [X(a), y0 + H]); math(c, 'n_0', X(a) + 9, y0 + 12, { size: 16 });
    for (const p of points) { const [x, y] = p.at(); c.beginPath(); c.arc(x, y, p.focused ? 9 : 7, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color(p === points[2] ? 'ink-strong' : 'two'); c.lineWidth = 2.25; c.stroke(); }
    const { upper, lower } = judge(kind, a, low, high), so = `Here f(n) is ${text[kind]}. From n<sub>0</sub> = ${big(a)} on, `;
    const up = upper ? `the ratio f(n)/n² never rises above c<sub>2</sub> = ${place(high)}, so <b>f = O(n²)</b>.` : kind === 'cube' ? 'the ratio f(n)/n² rises above every line. So f <b>isn’t</b> O(n²).' : `the ratio f(n)/n² still rises above c<sub>2</sub> = ${place(high)}. Take a larger c<sub>2</sub>${kind === 'padded' ? '' : ' or a larger n<sub>0</sub>'}.`;
    const down = lower ? ` It never falls below c<sub>1</sub> = ${place(low)}, so <b>f = Ω(n²)</b>.` : kind === 'log' ? ' It falls below every line, so f <b>isn’t</b> Ω(n²).' : kind === 'cube' ? ' It is Ω(n²), but this n<sub>0</sub> is too small for that c<sub>1</sub>.' : ` It falls below c<sub>1</sub> = ${place(low)}. Take a smaller c<sub>1</sub>.`;
    out.innerHTML = so + up + down + (upper && lower ? ' Together that’s <b>Θ(n²)</b>.' : '');
  }, (w) => (w >= 560 ? 300 : 280));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); withMath(redraw);
}
