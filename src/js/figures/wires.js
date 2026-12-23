// The four subspaces as wiring: every input direction v goes to one output direction u, or to nothing. The transpose
// and the pseudoinverse use the same wires the other way.

import { $, choices, color, math, onCanvas, withMath } from '../kit.js';

const N = 5, M = 4, R = 3;
const WORDS = {
  forward: '<i>A</i> sends each <i>v</i><sub>i</sub> to <i>u</i><sub>i</sub> and multiplies by <i>σ</i><sub>i</sub>. The null space goes to zero, and nothing that comes out has any part along <i>u</i><sub>4</sub>.',
  back: '<i>A</i><sup>T</sup> uses the same wires backwards, with the same factors. What it ignores is exactly what <i>A</i> never reaches, and what it never reaches is exactly what <i>A</i> ignores.',
  undo: '<i>A</i><sup>+</sup> goes back and divides, so it undoes whatever can be undone. Where <i>A</i> lost something it answers zero, because nothing is left to say what was there.',
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let mode = 'forward', redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, top = 46, row = (h - top - 34) / (N - 1), left = wide ? 170 : 84, right = w - left, y = (i) => top + i * row + 8, forward = mode === 'forward', dead = [left + (right - left) * (forward ? 0.42 : 0.58), y(R + 0.45)];
    const amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), blue = color('one');
    const text = (s, a, b, align, tint = color('ink-2')) => { c.fillStyle = tint; c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, a, b); };
    math(c, 'ℝ^5', left, 12, { align: 'center' }); math(c, 'ℝ^4', right, 12, { align: 'center' });
    const block = (a, from, to, tint) => { c.fillStyle = tint; c.globalAlpha = 0.12; c.beginPath(); c.roundRect(a - 30, y(from) - row / 2 + 4, 60, (to - from + 1) * row - 8, 8); c.fill(); c.globalAlpha = 1; };
    block(left, 0, R - 1, blue); block(right, 0, R - 1, blue); block(left, R, N - 1, grey); block(right, R, M - 1, grey);
    if (wide) { text('row space', left - 42, y(1), 'right'); text('null space', left - 42, y(R + 0.5), 'right'); text('column space', right + 42, y(1), 'left'); text('left null space', right + 42, y(R), 'left'); }
    else { text('row space', left - 2, y(-0.02) - 27, 'center'); text('column space', right + 2, y(-0.02) - 27, 'center'); }
    const wire = (from, to, tint, dash) => {
      const a = Math.atan2(to[1] - from[1], to[0] - from[0]); c.strokeStyle = c.fillStyle = tint; c.lineWidth = 2.25; c.setLineDash(dash ? [4, 4] : []); c.beginPath(); c.moveTo(...from); c.lineTo(to[0] - 8 * Math.cos(a), to[1] - 8 * Math.sin(a)); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(...to); c.lineTo(to[0] - 11 * Math.cos(a - 0.4), to[1] - 11 * Math.sin(a - 0.4)); c.lineTo(to[0] - 11 * Math.cos(a + 0.4), to[1] - 11 * Math.sin(a + 0.4)); c.fill();
    };
    for (let i = 0; i < R; i++) { const a = [left + 34, y(i)], b = [right - 34, y(i)]; if (forward) wire(a, b, amber); else wire(b, a, amber); math(c, `${mode === 'undo' ? '÷' : '×'} σ_${i + 1}`, (left + right) / 2, y(i), { align: 'center', ink: amber, patch: true }); }
    for (let i = R; i < (forward ? N : M); i++) wire(forward ? [left + 34, y(i)] : [right - 34, y(i)], [dead[0] + (forward ? -14 : 14), dead[1]], grey, true);
    math(c, '0', ...dead, { align: 'center', ink: grey, size: 20 });
    for (let i = 0; i < N; i++) math(c, `v_${i + 1}`, left, y(i), { align: 'center', ink, on: null, size: 18 });
    for (let i = 0; i < M; i++) math(c, `u_${i + 1}`, right, y(i), { align: 'center', ink, on: null, size: 18 });
    out.innerHTML = WORDS[mode];
  }, () => 312);
  choices($('.seg', fig), mode, (v) => { mode = v; redraw(); });
  withMath(redraw);
}
