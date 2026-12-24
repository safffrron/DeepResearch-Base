// Rejection sampling: points under an envelope, of which only those under the density are kept.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, normal } from '../chance.js';

const END = 4.5, raw = (x) => (Math.abs(x) > END ? 0 : (0.6 * bell((x + 0.95) / 0.75)) / 0.75 + (0.4 * bell((x - 1.35) / 0.5)) / 0.5);
const ALL = (() => { let s = 0; for (let i = 0; i < 9000; i++) s += raw(-END + (i + 0.5) / 1000) / 1000; return s; })();
/** A density with two hills that ends at ±4.5, and the normal envelope with the standard deviation s. */
export const density = (x) => raw(x) / ALL, q = (x, s) => bell(x / s) / s;
/** The smallest M with density <= M q everywhere. */
export function raise(s) { let M = 0; for (let i = 0; i <= 3600; i++) { const x = -END + i / 400; M = Math.max(M, density(x) / q(x, s)); } return M; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let s = 1.9, d = 1, dots = [], ready = false; const fresh = () => { dots = Array.from({ length: 900 }, () => [normal(), Math.random()]); redraw(); }, many = (n) => (n < 1e6 ? Math.round(n < 100 ? n : Number(n.toPrecision(3))).toLocaleString('en') : n < 1e9 ? `${num(n / 1e6, 0)} million` : n < 1e12 ? `${num(n / 1e9, 0)} billion` : `10<sup>${Math.round(Math.log10(n))}</sup>`);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!dots.length) return; const grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), M = raise(s), g = [0, 26, w, h - 186], X = (x) => ((x + 5.2) / 10.4) * w, peak = 0.33, top = Math.min(1.08 * M * q(0, s), 3 * peak), Y = (v) => g[1] + (1 - v / top) * g[3], floor = Y(0);
    let x0 = 0; for (const [t, k] of [['the density', blue], ['the envelope', amber]]) { c.fillStyle = k; c.fillRect(x0, 5, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 16; }
    c.save(); c.beginPath(); c.rect(...g); c.clip(); for (const [z, u] of dots) { const x = s * z, v = u * M * q(x, s), kept = v < density(x); if (v > top || Math.abs(x) > 5.2) continue; c.beginPath(); c.arc(X(x), Y(v), kept ? 2.6 : 2, 0, 7); c.fillStyle = kept ? blue : amber; c.globalAlpha = kept ? 0.9 : 0.55; c.fill(); } c.globalAlpha = 1; [[(x) => M * q(x, s), amber], [density, blue]].forEach(([f, hue]) => { c.strokeStyle = hue; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 420; i++) { const x = -5.2 + (10.4 * i) / 420; c[i ? 'lineTo' : 'moveTo'](X(x), Y(Math.min(f(x), 3 * top))); } c.stroke(); }); c.restore(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [0, floor], [w, floor]); for (const v of [-4, -2, 0, 2, 4]) say(c, num(v, 0), X(v), floor + 14, { align: 'center', size: 11 });
    const b = [44, h - 100, w - 52, 74], low = Math.max(2, Math.ceil(30 * Math.log10(M))), U = (n) => b[0] + ((n - 1) / 29) * b[2], V = (p) => b[1] + (p / low) * b[3]; say(c, 'Share that is kept, for 1 to 30 dimensions', 0, b[1] - 16, { ink: 'ink-2', size: 13 }); const marks = [0, Math.ceil(low / 2), low]; for (const p of marks) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [b[0], V(p)], [b[0] + b[2], V(p)]); const text = p === 0 ? '1' : p < 4 ? `1/${(10 ** p).toLocaleString('en')}` : ''; if (text) say(c, text, b[0] - 6, V(p), { align: 'right', size: 11 }); else { const n = say(c, String(-p).replace('-', '\u2212'), b[0] - 5, V(p) - 4, { align: 'right', size: 9 }); say(c, '10', b[0] - 6 - n, V(p), { align: 'right', size: 11 }); } } for (let n = 1; n <= 30; n++) { c.beginPath(); c.arc(U(n), V(n * Math.log10(M)), n === d ? 5.5 : 2.6, 0, 7); c.fillStyle = blue; c.globalAlpha = n === d ? 1 : 0.6; c.fill(); } c.globalAlpha = 1; for (const n of [1, 10, 20, 30]) say(c, String(n), U(n), b[1] + b[3] + 14, { align: 'center', size: 11 });
    const one = M < 100 ? `${num(100 / M, M > 10 ? 1 : 0)}%` : `one of ${many(M)}`; out.innerHTML = `The envelope holds <b>${many(M) === '1' ? num(M, 2) : M < 100 ? num(M, 2) : many(M)}</b> times as much as the density, so <b>${one}</b> of the points ${M < 100 ? 'are' : 'is'} kept.${d > 1 ? ` In ${d} dimensions it is one of <b>${many(M ** d)}</b>.` : ''}`;
  }, (w) => (w >= 560 ? 420 : 390));
  slider(A, (v) => { s = v / 100; if (ready) redraw(); }, (v) => num(v / 100)); slider(B, (v) => { d = v; if (ready) redraw(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); ready = true; fresh();
}
