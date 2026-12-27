// Two players each have a secret number and may exchange it once. The map shows how often you win, for every pair of limits.

import { $, $$, clamp, color, grip, handles, line, num, onCanvas, rgb, say } from '../kit.js';

/** How often you win if you keep numbers from s on and the other one keeps those from t on. */
export function wins(s, t) { const F = (1 - t + t * t) / 2, tail = (t * (1 - s * s)) / 2 + ((1 - t) ** 2 - Math.max(0, s - t) ** 2) / 2; return s * F + tail; }
/** The best limit against somebody with the limit t: keep x as soon as it wins more often than a new number. */
export function reply(t) { const F = (1 - t + t * t) / 2, below = F / t, above = (F + t) / (1 + t); return t > 0 && below <= t ? below : above; }
export const CALM = (Math.sqrt(5) - 1) / 2;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [best, both] = $$('.fig-controls > .button', fig); let s = 0.5, t = 0.8, X = 0, Y = 0, L = 1, redraw = () => {}; const at = (a, b) => [X + a * L, Y + (1 - b) * L];
  const p = { name: 'Both limits', at: () => at(s, t), move: (x, y) => { s = clamp((x - X) / L, 0, 1); t = clamp(1 - (y - Y) / L, 0, 1); redraw(); } }; handles(canvas, [p]);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; L = Math.min(w - 40, 270); X = wide ? 34 : (w - L) / 2 + 10; Y = 6; const n = 45, u = L / n, up = rgb('three'), down = rgb('four'), bg = rgb('panel'); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = wins((i + 0.5) / n, (j + 0.5) / n) - 0.5, q = Math.min(1, Math.abs(v) / 0.13), k = v > 0 ? up : down; c.fillStyle = `rgb(${bg.map((b, m) => Math.round(b + (k[m] - b) * q * 0.85)).join(' ')})`; c.fillRect(X + i * u, Y + (n - 1 - j) * u, u + 0.6, u + 0.6); }
    c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 100; i++) c.lineTo(...at(reply(i / 100), i / 100)); c.stroke(); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, at(CALM, 0), at(CALM, CALM)); line(c, at(0, CALM), at(CALM, CALM)); c.setLineDash([]); c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...at(CALM, CALM), 5, 0, 7); c.fill(); for (const v of [0, 0.5, 1]) { say(c, String(v), ...((q) => [q[0], q[1] + 12])(at(v, 0)), { align: 'center', size: 11 }); say(c, String(v), ...((q) => [q[0] - 7, q[1]])(at(0, v)), { align: 'right', size: 11 }); } say(c, 'your limit', X + L * 0.75, Y + L + 12, { align: 'center', size: 11.5 }); c.save(); c.translate(X - 14, Y + L * 0.25); c.rotate(-Math.PI / 2); say(c, 'the other’s limit', 0, 0, { align: 'center', size: 11.5 }); c.restore(); grip(c, p.at(), color('one'), p.focused);
    const v = wins(s, t), b = reply(t); if (wide) { const x = X + L + 40, rows = [['you keep numbers from', num(s, 2)], ['the other one keeps them from', num(t, 2)], ['you win', `${num(100 * v, 1)}%`], ['the best answer to this limit', num(b, 2)], ['then you’d win', `${num(100 * wins(b, t), 1)}%`]]; rows.forEach(([a, q], i) => { const y = 30 + i * 46; say(c, a, x, y, { size: 13, ink: 'ink-2' }); say(c, q, w - 12, y, { size: 18, weight: 600, ink: 'ink-strong', align: 'right' }); }); }
    out.innerHTML = `You keep numbers from ${num(s, 2)} on, and the other one from ${num(t, 2)} on. You win <b>${num(100 * v, 1)}%</b> of the games. ${Math.abs(s - CALM) < 0.006 && Math.abs(t - CALM) < 0.006 ? 'Nobody can improve anything on their side. This is the equilibrium.' : `Against this limit, ${num(b, 2)} would be the best answer.`}`;
  }, (w) => Math.min(w - 40, 270) + 30);
  best.addEventListener('click', () => { s = reply(t); redraw(); }); both.addEventListener('click', () => { s = t = CALM; redraw(); });
}
