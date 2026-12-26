// The work of one block of a transformer for its matrices, for the feed-forward part and for the attention, over the number of tokens.

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, inside, plane } from '../plane.js';

export const tokensOf = (v) => Math.round(10 ** (1 + (5 * v) / 100)), widthOf = (v) => 128 * 2 ** v;
/** Multiplications of one block for n tokens and vectors with d entries. */
export const work = (n, d) => ({ matrices: 4 * n * d * d, forward: 8 * n * d * d, attention: 2 * n * n * d });
export const takeover = (d) => 6 * d;
const SUP = (e) => String(e).replace(/\d/g, (q) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[q]), words = (v) => (v < 1e9 ? `${+(v / 1e6).toPrecision(2)} million` : v < 1e12 ? `${+(v / 1e9).toPrecision(2)} billion` : v < 1e15 ? `${+(v / 1e12).toPrecision(2)} trillion` : `${+(v / 1e15).toPrecision(2)} quadrillion`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let n = 1000, d = 1024, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const L = Math.log10, P = plane([42, 22, w - 52, h - 64], [1, 6, 5, 18]); axes(c, P, { xs: w >= 560 ? [1, 2, 3, 4, 5, 6] : [1, 3, 5], ys: [6, 9, 12, 15, 18], fx: (v) => (10 ** v >= 1e6 ? '1 million' : (10 ** v).toLocaleString('en-US')), fy: (v) => `10${SUP(v)}` }); say(c, 'Multiplications of one block', 4, 9, { size: 11 }); say(c, 'Tokens', w - 10, h - 8, { align: 'right', size: 11 });
    inside(c, P, () => { for (const [k, ink] of [['matrices', 'two'], ['forward', 'three'], ['attention', 'one']]) { c.strokeStyle = color(ink); c.lineWidth = k === 'attention' ? 3 : 2.25; c.beginPath(); for (const u of [1, 6]) c.lineTo(P.x(u), P.y(L(work(10 ** u, d)[k]))); c.stroke(); } const x = P.x(L(takeover(d))); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.setLineDash([4, 4]); line(c, [x, P.box[1]], [x, P.box[1] + P.box[3]]); c.setLineDash([]); });
    const q = work(n, d); for (const k of ['matrices', 'forward', 'attention']) dot(c, P.at(L(n), L(q[k])), color('ink-strong'), { r: 4.5 }); const lx = P.box[0] + 12, ly = P.box[1] + 14; [['one', 'attention'], ['three', 'feed-forward'], ['two', 'the four matrices']].forEach(([ink, t], i) => { c.fillStyle = color(ink); c.fillRect(lx, ly + i * 18 - 2, 14, 4); say(c, t, lx + 21, ly + i * 18, { size: 12, ink: 'ink-2' }); });
    const all = q.matrices + q.forward + q.attention; out.innerHTML = `With ${n.toLocaleString('en-US')} tokens and vectors with ${d.toLocaleString('en-US')} entries, a block needs <b>${words(all)}</b> multiplications, and the attention makes up <b>${(100 * q.attention / all).toFixed(q.attention / all < 0.095 ? 1 : 0)}%</b> of them. It overtakes the rest at ${takeover(d).toLocaleString('en-US')} tokens.`;
  }, (w) => (w >= 560 ? 310 : 290));
  slider(S[0], (v) => { n = tokensOf(v); if (ready) redraw(); }, (v) => tokensOf(v).toLocaleString('en-US')); slider(S[1], (v) => { d = widthOf(v); if (ready) redraw(); }, (v) => widthOf(v).toLocaleString('en-US')); ready = true; redraw();
}
