// How an interpreter works: the formula becomes a list of tiny orders, and each one takes numbers from a pile or puts one on it.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

/** A formula as a tree: a number, a name, or [sign, left, right]. */
export const TREE = ['+', ['*', 'days', ['*', ['*', 24, 60], 60]], 'secs'], WITH = { days: 3, secs: 7 };
const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b };
export const value = (t, v) => (Array.isArray(t) ? OPS[t[0]](value(t[1], v), value(t[2], v)) : typeof t === 'string' ? v[t] : t);
/** Both sides first, then the sign. */
export const compile = (t) => (Array.isArray(t) ? [...compile(t[1]), ...compile(t[2]), ['do', t[0]]] : [[typeof t === 'string' ? 'load' : 'const', t]]);
/** What contains only numbers can be calculated beforehand. */
export function fold(t) { if (!Array.isArray(t)) return t; const a = fold(t[1]), b = fold(t[2]); return typeof a === 'number' && typeof b === 'number' ? OPS[t[0]](a, b) : [t[0], a, b]; }
/** The pile after each order, beginning with the empty one. */
export function trace(code, v) { const out = [[]]; let s = []; for (const [k, x] of code) { if (k === 'do') { const b = s[s.length - 1], a = s[s.length - 2]; s = [...s.slice(0, -2), OPS[x](a, b)]; } else s = [...s, k === 'load' ? v[x] : x]; out.push(s); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), box = $('.slider', fig), input = $('input', box); let how = 'plain', k = 3, ready = false; const code = () => compile(how === 'plain' ? TREE : fold(TREE)), n1 = (x) => x.toLocaleString('en-US');
  const text = ([a, x]) => (a === 'load' ? `load ${x}` : a === 'const' ? `load ${n1(x)}` : x === '*' ? 'multiply' : 'add');
  const redraw = onCanvas(canvas, (c, w) => {
    const G = code(), T = trace(G, WITH), wide = w >= 560, r = 22, lw = wide ? 190 : 128, sx = wide ? 270 : 158, bw = wide ? 150 : Math.min(120, w - sx), base = 24 + 9 * r; say(c, 'orders', 0, 9, { size: 12 }); say(c, 'the pile', sx, 9, { size: 12 });
    G.forEach((q, i) => { const y = 20 + i * r, on = i === k - 1; if (on) { c.fillStyle = color('one'); c.beginPath(); c.roundRect(0, y, lw, r - 2, 5); c.fill(); } say(c, text(q), 8, y + 10.5, { size: 13, weight: on ? 600 : 400, ink: on ? 'panel' : i < k ? 'ink-3' : 'ink-strong' }); });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx - 4, 60); c.lineTo(sx - 4, base); c.lineTo(sx + bw + 4, base); c.lineTo(sx + bw + 4, 60); c.stroke();
    T[k].forEach((v, i) => { const y = base - 4 - (i + 1) * 32, top = i === T[k].length - 1; c.fillStyle = color(top ? 'two' : 'one'); c.globalAlpha = 0.9; c.beginPath(); c.roundRect(sx, y, bw, 28, 5); c.fill(); c.globalAlpha = 1; say(c, n1(v), sx + bw / 2, y + 14.5, { align: 'center', size: 14, weight: 600, ink: 'panel' }); });
    if (wide) { say(c, 'names', 480, 9, { size: 12 }); Object.entries(WITH).forEach(([a, v], i) => say(c, `${a} = ${v}`, 480, 34 + i * 22, { size: 13.5, weight: 600, ink: 'ink-strong' })); }
    out.innerHTML = `${k === 0 ? 'The pile is empty.' : k === G.length ? `Done. The result <b>${n1(T[k][0])}</b> lies on the pile.` : `Step ${k} of ${G.length}: <b>${text(G[k - 1])}</b>.`} ${how === 'plain' ? `${G.length} orders in all.` : `${G.length} orders in place of ${compile(TREE).length}, because 24 · 60 · 60 was calculated beforehand.`}`;
  }, () => 24 + 9 * 22 + 6);
  const set = () => { const n = code().length; input.max = n; k = Math.min(k, n); input.value = k; input.dispatchEvent(new Event('input')); }; slider(box, (v) => { k = v; if (ready) redraw(); }); choices($('.seg', fig), how, (v) => { how = v; set(); redraw(); }); ready = true; redraw();
}
