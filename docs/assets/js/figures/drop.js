// Inverse transform sampling. A uniform number on the vertical axis goes across to the distribution function and down
// to a value.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { bell, below, boxes, probit } from '../chance.js';

const WORDS = [['the', 0.42], ['a', 0.27], ['his', 0.15], ['my', 0.1], ['no', 0.06]];
/** For each distribution: where it lives, its distribution function, its quantile function and its density. */
export const KINDS = {
  normal: { box: [-3.4, 3.4], F: below, Q: probit, f: bell, ticks: [-3, -2, -1, 0, 1, 2, 3] },
  exponential: { box: [0, 5.2], F: (x) => (x <= 0 ? 0 : 1 - Math.exp(-x)), Q: (u) => -Math.log(1 - u), f: (x) => (x < 0 ? 0 : Math.exp(-x)), ticks: [0, 1, 2, 3, 4, 5] },
  twin: { box: [-3.6, 3.6], F: (x) => 0.6 * below((x + 1.5) / 0.6) + 0.4 * below((x - 1.4) / 0.45), f: (x) => bell((x + 1.5) / 0.6) + (0.4 / 0.45) * bell((x - 1.4) / 0.45), ticks: [-3, -2, -1, 0, 1, 2, 3], Q(u) { let a = -9, b = 9; for (let i = 0; i < 55; i++) { const m = (a + b) / 2; if (this.F(m) < u) a = m; else b = m; } return (a + b) / 2; } },
  words: { box: [0.4, 5.6], F: (x) => WORDS.reduce((s, [, p], i) => s + (i + 1 <= x ? p : 0), 0), Q: (u) => { let s = 0, i = 0; while (i < 4 && (s += WORDS[i][1]) < u) i++; return i + 1; }, ticks: [1, 2, 3, 4, 5] },
};
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'normal', u = 0.8, drops = [], g = [40, 10, 1, 1]; const Y = (v) => g[1] + (1 - v) * g[3];
  const point = { name: 'The uniform number u', at: () => [g[0], Y(u)], move(x, y) { u = clamp(1 - (y - g[1]) / g[3], 0.002, 0.998); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = KINDS[kind], [a, b] = K.box, words = kind === 'words', low = 118; g = [40, 24, w - 52, h - 24 - low - 34]; const X = (x) => g[0] + ((x - a) / (b - a)) * g[2], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), q = K.Q(u), base = h - 26;
    c.lineWidth = 1; for (const v of [0, 0.5, 1]) { c.strokeStyle = v ? soft : grey; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, String(v), g[0] - 14, Y(v), { align: 'right' }); } math(c, 'F', g[0] + 14, 11, { ink: blue, size: 16 }); say(c, 'the distribution function', g[0] + 30, 11, { ink: 'ink-2', size: 13 });
    c.strokeStyle = blue; c.lineWidth = 2.5; c.lineJoin = 'round'; if (words) { let s = 0; line(c, [X(a), Y(0)], [X(1), Y(0)]); WORDS.forEach(([, p], i) => { c.setLineDash([2, 4]); line(c, [X(i + 1), Y(s)], [X(i + 1), Y(s + p)]); c.setLineDash([]); s += p; line(c, [X(i + 1), Y(s)], [X(i === 4 ? b : i + 2), Y(s)]); c.beginPath(); c.arc(X(i + 1), Y(s), 3.5, 0, 7); c.fillStyle = blue; c.fill(); }); } else { c.beginPath(); for (let i = 0; i <= 240; i++) { const x = a + ((b - a) * i) / 240; c[i ? 'lineTo' : 'moveTo'](X(x), Y(K.F(x))); } c.stroke(); }
    // what has been dropped so far
    const n = words ? 5 : 40, count = words ? WORDS.map((_, i) => drops.filter((v) => v === i + 1).length) : boxes(drops, a, b, n), total = drops.length || 1, wide = words ? 1 : (b - a) / n, top = words ? 0.46 : Math.max(...K.ticks.concat([-1.5, 1.4, 0]).map((x) => (x < a ? 0 : K.f(x)))) * 1.3, H = (v) => base - Math.min(1.15, v / top) * (low - 22);
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); c.fillStyle = amber; c.globalAlpha = 0.45; count.forEach((k, i) => { const d = k / total / wide, x = words ? X(i + 1) - 16 : X(a + i * wide); if (k) c.fillRect(x, H(d), words ? 32 : (g[2] / n) - 1, base - H(d)); }); c.globalAlpha = 1;
    if (words) WORDS.forEach(([name, p], i) => { c.strokeStyle = blue; c.lineWidth = 2; line(c, [X(i + 1) - 18, H(p)], [X(i + 1) + 18, H(p)]); say(c, name, X(i + 1), base + 14, { align: 'center', ink: 'ink-2', size: 13 }); }); else { c.strokeStyle = blue; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 240; i++) { const x = a + ((b - a) * i) / 240; c[i ? 'lineTo' : 'moveTo'](X(x), H(K.f(x))); } c.stroke(); for (const t of K.ticks) say(c, num(t, 0), X(t), base + 14, { align: 'center' }); }
    c.strokeStyle = amber; c.lineWidth = 2; c.setLineDash([6, 4]); line(c, [g[0], Y(u)], [X(q), Y(u)]); line(c, [X(q), Y(u)], [X(q), base]); c.setLineDash([]); c.beginPath(); c.arc(X(q), Y(u), 4.5, 0, 7); c.fillStyle = amber; c.fill(); c.beginPath(); c.arc(X(q), base, 4.5, 0, 7); c.fill(); grip(c, point.at(), ink, point.focused); math(c, 'u', g[0] - 16, Y(u) - 14, { align: 'center' });
    out.innerHTML = `<i>u</i> = ${num(u)} ${words ? `falls into the piece of “<b>${WORDS[q - 1][0]}</b>”.` : `leads to <i>Q</i>(<i>u</i>) = <b>${num(q)}</b>.`}${drops.length ? ` ${drops.length.toLocaleString('en')} numbers have been dropped.` : ''}`;
  }, (w) => (w >= 560 ? 400 : 380));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; drops = []; redraw(); }); $('.button', fig).addEventListener('click', () => { for (let i = 0; i < 100; i++) { u = clamp(Math.random(), 1e-9, 1 - 1e-9); drops.push(KINDS[kind].Q(u)); } u = clamp(u, 0.002, 0.998); redraw(); }); withMath(redraw);
}
