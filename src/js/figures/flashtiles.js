// The table of attention has a number for each pair of words. If it's worked off in tiles that fit into the shared memory, it never has to go to the memory at all.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

export const D = 64;
/** Numbers that move between the memory and the caches. Plain: the table of scores and the one of weights are both written and read, plus queries, keys, values and results. */
export const plain = (n) => 4 * n * n + 4 * n * D;
/** In tiles: m = M / (4 d) words at a time. For each pair of groups the queries, keys, values and the results so far are fetched, and the results are written back. */
export const flash = (n, M) => { const m = Math.min(n, M / (4 * D)); return 5 * (n / m) ** 2 * m * D; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let e = 12, q = 20, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const n = 2 ** e, M = 2 ** q, m = Math.min(n, M / (4 * D)), G = n / m, wide = w >= 560, side = wide ? 210 : Math.min(170, w * 0.6), X = wide ? 0 : (w - side) / 2, show = Math.min(G, 32), a = side / show; say(c, 'the table, in tiles', X, 9, { size: 12 }); c.fillStyle = color('panel-2'); c.fillRect(X, 20, side, side); for (let i = 0; i < show; i++) for (let j = 0; j < show; j++) { const now = i === Math.floor(show / 3) && j === Math.floor(show / 2), row = i === Math.floor(show / 3) && j < Math.floor(show / 2); c.fillStyle = color(now ? 'four' : i < Math.floor(show / 3) || row ? 'one' : 'panel-2'); c.globalAlpha = now ? 0.95 : i < Math.floor(show / 3) || row ? 0.35 : 1; c.fillRect(X + j * a, 20 + i * a, Math.max(0.5, a - (a > 5 ? 1.5 : 0.4)), Math.max(0.5, a - (a > 5 ? 1.5 : 0.4))); } c.globalAlpha = 1;
    const x0 = wide ? 290 : 46, y0 = wide ? 26 : 20 + side + 40, P = plane([x0, y0, w - x0 - 14, h - y0 - 38], [10, 17, 5.2, 11.2]), l10 = Math.log10; say(c, 'numbers that move', wide ? x0 - 44 : 0, y0 - 14, { size: 12 }); axes(c, P, { xs: [10, 12, 14, 16], ys: [6, 8, 10], fx: (v) => `${2 ** (v - 10)}k`, fy: (v) => ['', '', '', '', '', '', '1 M', '', '100 M', '', '10 G'][v] }); say(c, 'words in the text', P.box[0] + P.box[2] / 2, h - 6, { size: 12, align: 'center' }); graph(c, P, (u) => l10(plain(2 ** u)), color('two'), { width: 2.5 }); graph(c, P, (u) => l10(flash(2 ** u, M)), color('one'), { width: 2.75 }); dot(c, [P.x(e), P.y(l10(plain(n)))], color('two'), { r: 6 }); dot(c, [P.x(e), P.y(l10(flash(n, M)))], color('one'), { r: 6 }); [['two', 'the table is written down'], ['one', 'in tiles']].forEach(([ink, t], i) => { const y = P.box[1] + 10 + i * 17; c.fillStyle = color(ink); c.fillRect(P.box[0] + 8, y - 2, 14, 4); say(c, t, P.box[0] + 28, y, { size: 12 }); });
    const r = plain(n) / flash(n, M), f = (v) => (v >= 1e9 ? `${(v / 1e9).toFixed(v < 1e10 ? 1 : 0)} billion` : `${(v / 1e6).toFixed(v < 1e7 ? 1 : 0)} million`); out.innerHTML = `${n.toLocaleString('en-US')} words in ${G > 1 ? `${Math.round(G * G).toLocaleString('en-US')} tiles of ${m.toLocaleString('en-US')} × ${m.toLocaleString('en-US')}` : 'a single tile'}. ${f(flash(n, M))} numbers move in place of ${f(plain(n))}, <b>${r >= 10 ? Math.round(r) : r.toFixed(1)} times fewer</b>.`;
  }, (w) => (w >= 560 ? 270 : 20 + Math.min(170, w * 0.6) + 40 + 200));
  slider(S[0], (v) => { e = v; if (ready) redraw(); }, (v) => (2 ** v).toLocaleString('en-US')); slider(S[1], (v) => { q = v; if (ready) redraw(); }, (v) => (v < 20 ? `${2 ** (v - 10)}k` : `${2 ** (v - 20)} million`)); ready = true; redraw();
}
