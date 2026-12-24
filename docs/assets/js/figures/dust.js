// The Cantor set, and the way to one of its points, left or right at each step.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';

/** The left ends of the pieces after n steps. Each piece is 3^-n long. */
export const pieces = (n) => { let out = [0]; for (let k = 1; k <= n; k++) out = out.flatMap((a) => [a, a + 2 * 3 ** -k]); return out; };
/** The digits, 0 or 2, to the base 3 of a point of the Cantor set that is nearest to x. */
export function digits(x, n = 24) { const out = []; for (let k = 0; k < n; k++) { const t = 3 * x; if (t < 1.5) { out.push(0); x = Math.min(1, t); } else { out.push(2); x = Math.max(0, t - 2); } } return out; }
export const value = (d) => d.reduce((s, v, k) => s + v * 3 ** (-k - 1), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let n = 4, x = 0.72, w0 = 600, ready = false;
  const point = { name: 'The point', at: () => [4 + value(digits(x)) * (w0 - 8), 14], move(px) { x = clamp((px - 4) / (w0 - 8), 0, 1); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    w0 = w; const ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3'), D = digits(x), v = value(D), X = (t) => 4 + t * (w - 8), rows = Math.max(n, 1), gap = Math.min(30, (h - 76) / (rows + 1)); for (let k = 0; k <= n; k++) { const y = 38 + k * gap, tall = Math.min(12, gap * 0.55), len = 3 ** -k * (w - 8); for (const a of pieces(k)) { const mine = v >= a - 1e-9 && v <= a + 3 ** -k + 1e-9; c.fillStyle = mine ? amber : blue; c.globalAlpha = mine ? 1 : 0.65; c.fillRect(X(a), y, Math.max(0.7, len), tall); } c.globalAlpha = 1; }
    c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [X(v), 22], [X(v), 38 + n * gap + 14]); c.setLineDash([]); c.strokeStyle = ink; line(c, [4, 14], [w - 4, 14]); grip(c, point.at(), amber, point.focused); const y = h - 14; let u = 0; u += say(c, `${num(v, 6)} = 0.`, 0, y, { ink: 'ink-strong', size: 14 }); for (let k = 0; k < (w < 560 ? 14 : 24); k++) u += say(c, String(D[k]), u, y, { ink: k < n ? 'two' : 'ink-3', size: 14, weight: k < n ? 600 : 400 }); u += say(c, '\u2026', u, y, { size: 14 }); say(c, 'to the base 3', u + 8, y, { size: 12 });
    const way = D.slice(0, Math.max(1, n)).map((d) => (d ? 'right' : 'left')).slice(0, 8).join(', '); out.innerHTML = `After ${n} ${n === 1 ? 'step' : 'steps'} there ${n ? 'are' : 'is'} <b>${2 ** n}</b> ${n ? 'pieces' : 'piece'}, together of length ${num((2 / 3) ** n, 3)}. The way to this point is ${n ? way : 'still open'}${n > 8 ? ', \u2026' : ''}.`;
  }, (w) => (w >= 560 ? 300 : 280));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
