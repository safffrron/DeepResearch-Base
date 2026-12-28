// A graphics processor calculates much faster, but each launch of a kernel costs a few microseconds. From which size on is it worth it?

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

/** Nanoseconds for one number: a core of the processor, and the graphics processor. */
export const CORE = 0.25, CARD = 0.001;
/** Microseconds for `steps` simple operations on n numbers each, one kernel for each step or all fused into one. */
export const core = (n, steps) => (n * steps * CORE) / 1000;
export const card = (n, steps, launch, fused) => (fused ? 1 : steps) * launch + (n * steps * CARD) / 1000;
/** From this n on the card is faster. */
export const even = (steps, launch, fused) => ((fused ? 1 / steps : 1) * launch * 1000) / (CORE - CARD);
const count = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} million` : Math.round(n).toLocaleString('en-US')), span = (t) => (t < 1 ? `${(1000 * t).toFixed(0)} ns` : t < 1000 ? `${t.toFixed(t < 10 ? 1 : 0)} µs` : `${(t / 1000).toFixed(1)} ms`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), fuse = $('.fig-controls > .button', fig); let e = 13, launch = 5, steps = 8, fused = false, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const P = plane([48, 26, w - 58, h - 26 - 38], [6, 26, -1, 5]), l10 = Math.log10; axes(c, P, { xs: w >= 560 ? [6, 10, 14, 18, 22, 26] : [6, 12, 18, 24], ys: [-1, 1, 3, 5].map((v) => v || 1e-9), fx: (v) => (v < 10 ? String(2 ** v) : v < 20 ? `${2 ** (v - 10)}k` : `${2 ** (v - 20)}M`), fy: (v) => ({ '-1': '0.1 µs', 1: '10 µs', 3: '1 ms', 5: '100 ms' })[v] }); say(c, 'numbers in the tensor', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    c.save(); c.beginPath(); c.rect(...P.box); c.clip(); graph(c, P, (u) => l10(core(2 ** u, steps)), color('two'), { width: 2.5 }); graph(c, P, (u) => l10(card(2 ** u, steps, launch, fused)), color('one'), { width: 2.75 }); c.restore(); const m = Math.log2(even(steps, launch, fused)); if (m > 6 && m < 26) { c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1.5; line(c, [P.x(m), P.y(l10(core(2 ** m, steps)))], [P.x(m), P.box[1] + P.box[3]]); c.setLineDash([]); dot(c, [P.x(m), P.y(l10(core(2 ** m, steps)))], color('three'), { r: 5 }); } [['two', 'one core of the processor'], ['one', 'the graphics processor']].forEach(([ink, t], i) => { const x = P.box[0] + 8, y = 36 + i * 18; c.strokeStyle = color(ink); c.lineWidth = 3; line(c, [x, y], [x + 14, y]); say(c, t, x + 20, y + 0.5, { size: 12, ink: 'ink-2' }); });
    const n = 2 ** e, a = core(n, steps), b = card(n, steps, launch, fused); for (const [v, ink] of [[a, 'two'], [b, 'one']]) dot(c, [P.x(e), P.y(l10(v))], color(ink), { r: 6.5 }); const wait = ((fused ? 1 : steps) * launch) / b;
    out.innerHTML = `${steps} step${steps > 1 ? 's' : ''} on ${count(n)} numbers: ${span(a)} on the core, <b>${span(b)}</b> on the card, and ${wait > 0.995 ? 'nearly all' : `${Math.round(100 * wait)}%`} of that is for launching. The card is worth it from ${count(even(steps, launch, fused))} numbers on.`;
  }, (w) => (w >= 560 ? 300 : 290));
  slider(S[0], (v) => { e = v; if (ready) redraw(); }, (v) => count(2 ** v)); slider(S[1], (v) => { launch = v; if (ready) redraw(); }, (v) => `${v} µs`); slider(S[2], (v) => { steps = v; if (ready) redraw(); }); fuse.addEventListener('click', () => { fused = !fused; fuse.textContent = fused ? 'One kernel for each step' : 'Fuse all steps into one kernel'; redraw(); }); ready = true; redraw();
}
