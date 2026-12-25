// The best union of k intervals for random answers, and how well such rules can follow coin flips for growing numbers of examples.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { lchoose } from '../chance.js';
import { randomFrom } from '../maze.js';
import { pieces, unions } from '../theory.js';

export const sizes = (v) => Math.round(5 * 200 ** (v / 100)), GRID = [5, 8, 12, 20, 30, 50, 80, 130, 200, 320, 500, 1000];
/** The logarithm of the number of labellings that at most k intervals can produce on n points: the sum of (n + 1 over 2j) for j up to k. */
export function logLists(n, k) { let top = -Infinity; const l = []; for (let j = 0; j <= k && 2 * j <= n + 1; j++) { const v = lchoose(n + 1, 2 * j); l.push(v); top = Math.max(top, v); } return top + Math.log(l.reduce((s, v) => s + Math.exp(v - top), 0)); }
export const counted = (n, k) => Math.min(1, Math.sqrt((2 * logLists(n, k)) / n));
/** 1 - 2e, where e is the smallest error of the class on coin flips, as a mean over many flips. */
export function measured(n, k, flips, random) { let s = 0; for (let i = 0; i < flips; i++) { const y = Uint8Array.from({ length: n }, () => (random() < 0.5 ? 1 : 0)); s += 1 - (2 * unions(y, k).wrong[k]) / n; } return s / flips; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sk, sn] = fig.querySelectorAll('.slider'); let k = 2, n = 42, seed = 1, E = null, ready = false; const memory = {}; let redraw = () => {};
  const curve = (q) => (memory[q] ??= GRID.map((m) => measured(m, q, Math.round(24 + 1500 / m), randomFrom(`coins ${q} ${m}`)))), make = () => { const g = randomFrom(`flip ${seed} ${n}`), x = Array.from({ length: n }, g).sort((a, b) => a - b), y = x.map(() => (g() < 0.5 ? 1 : 0)), U = unions(y, k); E = { x, y, rule: U.rule(k), wrong: U.wrong[k] }; }; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 40, W = w - X - 12, x = (v) => X + v * W, r = n > 400 ? 1.4 : n > 120 ? 2.2 : 4.2; say(c, 'Coin flips (dots), and the best rule for them (bars)', 8, 8, { size: 11 }); for (const [a, b] of pieces(E.x, E.rule)) { c.fillStyle = color('one'); c.globalAlpha = 0.16; c.fillRect(x(a), 22, x(b) - x(a), 64); c.globalAlpha = 1; c.fillRect(x(a), 86, x(b) - x(a), 5); } c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, 88], [X + W, 88]);
    E.x.forEach((v, i) => { c.beginPath(); c.arc(x(v), (E.y[i] ? 34 : 70) + (((i * 5) % 7) - 3) * 1.6, r, 0, 7); c.fillStyle = color(E.rule[i] === E.y[i] ? 'three' : 'four'); c.fill(); }); say(c, 'yes', X - 10, 34, { align: 'right', size: 11 }); say(c, 'no', X - 10, 70, { align: 'right', size: 11 });
    const top = 132, L = (v) => Math.log10(v), P = plane([X, top, W, h - top - 40], [L(5), 3, 0, 1]), R = curve(k); axes(c, P, { xs: [5, 10, 20, 50, 100, 200, 500, 1000].map(L), ys: [0, 0.25, 0.5, 0.75, 1], fx: (v) => (10 ** v).toLocaleString('en-US', { maximumFractionDigits: 0 }), fy: (v) => num(v, v % 0.5 ? 2 : 1) }); say(c, 'How well the class follows coin flips', 8, top - 15, { size: 11 }); say(c, 'Examples', w - 12, h - 8, { align: 'right', size: 11 });
    inside(c, { ...P, box: [X, top - 3, W, P.box[3] + 6] }, () => { c.strokeStyle = color('two'); c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 120; i++) { const m = 10 ** (L(5) + ((3 - L(5)) * i) / 120); c.lineTo(P.x(L(m)), P.y(counted(Math.round(m), k))); } c.stroke(); c.strokeStyle = color('one'); c.lineWidth = 3; c.beginPath(); GRID.forEach((m, i) => c.lineTo(P.x(L(m)), P.y(R[i]))); c.stroke(); });
    const now = 1 - (2 * E.wrong) / n; c.beginPath(); c.arc(P.x(L(n)), P.y(now), 6, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); const lx = X + W * (w >= 560 ? 0.62 : 0.44); c.fillStyle = color('two'); c.fillRect(lx, top + 8, 13, 4); say(c, 'bound from counting', lx + 19, top + 10, { size: 12, ink: 'ink-2' }); c.fillStyle = color('one'); c.fillRect(lx, top + 25, 13, 4); say(c, 'measured', lx + 19, top + 27, { size: 12, ink: 'ink-2' });
    out.innerHTML = `With at most ${k} interval${k > 1 ? 's' : ''} one gets <b>${n - E.wrong} of ${n}</b> coin flips right. So for these flips 1 − 2<i>e</i> is <b>${num(now, 2)}</b> (the dot). ${E.wrong === 0 ? 'The class has learned them by heart.' : now < 0.3 ? 'The class can hardly fool itself any more.' : 'There is a lot of room for self-deception.'} The bound from counting is ${num(counted(n, k), 2)}.`;
  }, (w) => (w >= 560 ? 370 : 360));
  slider(sk, (v) => { k = v; if (ready) { make(); redraw(); } }); slider(sn, (v) => { n = sizes(v); if (ready) { make(); redraw(); } }, (v) => sizes(v).toLocaleString('en-US')); $$('.button', fig)[0].addEventListener('click', () => { seed++; make(); redraw(); }); make(); ready = true; redraw();
}
