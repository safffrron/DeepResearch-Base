// Where in a square is one closer to the centre than to the nearest side? Four parabolas cut out the region.

import { $, $$, choices, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Is the point closer to the centre than to the side, to a corner, or in a disc to the edge? The square goes from -1 to 1, and the disc has the radius 1. */
export const closer = { side: (x, y) => Math.hypot(x, y) < 1 - Math.max(Math.abs(x), Math.abs(y)), corner: (x, y) => Math.abs(x) + Math.abs(y) < 1, disc: (x, y) => Math.hypot(x, y) < 0.5 };
export const SHARE = { side: (4 * Math.SQRT2 - 5) / 3, corner: 1 / 2, disc: 1 / 4 };
/** How far the region reaches in the direction t. */
export const edge = { side: (t) => 1 / (1 + Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t)))), corner: (t) => 1 / (Math.abs(Math.cos(t)) + Math.abs(Math.sin(t))), disc: () => 0.5 };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more] = $$('.fig-controls > .button', fig), r = randomFrom('centre 2'); let kind = 'side', D = [], redraw = () => {}; const throwAt = (k) => { while (k > 0) { const p = [2 * r() - 1, 2 * r() - 1]; if (kind === 'disc' && Math.hypot(...p) > 1) continue; D.push(p); k--; } }; throwAt(200);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, L = Math.min(w - 8, 280), R = L / 2, X = wide ? 4 + R : w / 2, Y = 4 + R, at = (x, y) => [X + x * R, Y - y * R], ring = (f) => { c.beginPath(); for (let i = 0; i < 360; i++) { const t = (Math.PI * i) / 180, q = f(t); c.lineTo(...at(q * Math.cos(t), q * Math.sin(t))); } c.closePath(); }; c.fillStyle = color('panel-2'); if (kind === 'disc') { ring(() => 1); c.fill(); } else c.fillRect(X - R, Y - R, L, L); ring(edge[kind]); c.fillStyle = color('one'); c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; c.strokeStyle = color('one'); c.lineWidth = 2; c.stroke();
    const dots = D.slice(-3000); for (const [x, y] of dots) { c.fillStyle = color(closer[kind](x, y) ? 'one' : 'two'); c.globalAlpha = 0.75; c.beginPath(); c.arc(...at(x, y), dots.length > 800 ? 1.4 : 2.4, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(X, Y, 4, 0, 7); c.fill();
    if (kind === 'side') { c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, at(-1, -1), at(1, 1)); line(c, at(-1, 1), at(1, -1)); c.setLineDash([]); }
    const hits = D.filter(([x, y]) => closer[kind](x, y)).length, n = D.length; if (wide) { const x = X + R + 44, rows = [['darts', n.toLocaleString('en-US')], ['closer to the centre', hits.toLocaleString('en-US')], ['their share', `${num((100 * hits) / n, 1)}%`], ['the exact share', `${num(100 * SHARE[kind], 1)}%`]]; rows.forEach(([t, v], i) => { const y = 60 + i * 48; say(c, t, x, y, { size: 13, ink: 'ink-2' }); say(c, v, w - 12, y, { size: 19, weight: 600, ink: 'ink-strong', align: 'right' }); }); }
    out.innerHTML = `${hits.toLocaleString('en-US')} of ${n.toLocaleString('en-US')} darts are closer to the centre, that’s <b>${num((100 * hits) / n, 1)}%</b>. ${kind === 'side' ? 'The exact share is (4√2 − 5)/3 = <b>21.9%</b>.' : kind === 'corner' ? 'The exact share is <b>one half</b>: the inner square has half the area.' : 'The exact share is <b>one quarter</b>: the inner disc has half the radius.'}`;
  }, (w) => Math.min(w - 8, 280) + 8);
  choices($('.seg', fig), kind, (v) => { kind = v; D = []; throwAt(200); redraw(); }); more.addEventListener('click', () => { throwAt(1000); redraw(); });
}
