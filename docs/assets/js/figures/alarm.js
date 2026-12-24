// A burglar, an earthquake, an alarm, a neighbour and the radio. Exact probabilities, by adding up all 32 cases.

import { $, color, line, num, onCanvas, say } from '../kit.js';

export const NAMES = ['Burglar', 'Earthquake', 'Alarm', 'Neighbour calls', 'Radio reports'], WAYS = [[0, 2], [1, 2], [2, 3], [1, 4]], AT = [[0.23, 0.13], [0.67, 0.13], [0.45, 0.5], [0.45, 0.87], [0.8, 0.5]];
const yes = (p, v) => (v ? p : 1 - p);
export const joint = ([b, e, a, c, r]) => yes(0.01, b) * yes(0.01, e) * yes(b && e ? 0.97 : b ? 0.95 : e ? 0.3 : 0.001, a) * yes(a ? 0.9 : 0.02, c) * yes(e ? 0.9 : 0.001, r);
/** The probability of each event, given what is known: 1 for yes, 0 for no, null for unknown. */
export function beliefs(known) { let all = 0; const s = NAMES.map(() => 0); for (let n = 0; n < 32; n++) { const v = NAMES.map((_, i) => (n >> i) & 1); if (known.some((k, i) => k !== null && k !== v[i])) continue; const p = joint(v); all += p; v.forEach((q, i) => { s[i] += p * q; }); } return s.map((v) => v / all); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [forget, ring, radio] = fig.querySelectorAll('.fig-controls > .button'); let known = NAMES.map(() => null), focus = -1, size = [1, 1], g = [1, 1]; const place = (i) => [(g[0] < 560 ? [0.23, 0.67, 0.35, 0.35, 0.81][i] : AT[i][0]) * g[0], AT[i][1] * g[1]], turn = (i) => { known[i] = known[i] === null ? 1 : known[i] === 1 ? 0 : null; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), panel = color('panel'), P = beliefs(known); g = [w, h]; size = [wide ? 150 : 112, 58];
    for (const [i, j] of WAYS) { const a = place(i), b = place(j), d = [b[0] - a[0], b[1] - a[1]], k = Math.min(Math.abs((size[0] / 2 + 7) / (d[0] || 1e-9)), Math.abs((size[1] / 2 + 7) / (d[1] || 1e-9))), e = [b[0] - d[0] * k, b[1] - d[1] * k], l = Math.hypot(...d), u = [d[0] / l, d[1] / l]; c.strokeStyle = c.fillStyle = grey; c.lineWidth = 1.75; line(c, a, [e[0] - 7 * u[0], e[1] - 7 * u[1]]); c.beginPath(); c.moveTo(...e); c.lineTo(e[0] - 11 * u[0] + 5 * u[1], e[1] - 11 * u[1] - 5 * u[0]); c.lineTo(e[0] - 11 * u[0] - 5 * u[1], e[1] - 11 * u[1] + 5 * u[0]); c.fill(); }
    NAMES.forEach((name, i) => { const [x, y] = place(i), [W, H] = size, k = known[i]; c.fillStyle = panel; c.fillRect(x - W / 2, y - H / 2, W, H); c.fillStyle = soft; c.fillRect(x - W / 2, y - H / 2, W, H); c.fillStyle = k === null ? blue : amber; c.globalAlpha = 0.8; c.fillRect(x - W / 2 + 8, y + 11, (W - 16) * P[i], 9); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; c.strokeRect(x - W / 2 + 8, y + 11, W - 16, 9); c.strokeStyle = k !== null ? amber : focus === i ? ink : grey; c.lineWidth = k !== null || focus === i ? 2.5 : 1; c.strokeRect(x - W / 2, y - H / 2, W, H); say(c, name, x, y - 15, { align: 'center', ink: 'ink-strong', size: wide ? 14 : 13, weight: 500 }); say(c, k === null ? `${num(100 * P[i], P[i] < 0.0995 ? 1 : 0)}%` : k ? 'yes' : 'no', x, y + 1, { align: 'center', ink: 'ink-2', size: 13 }); });
    out.innerHTML = known.every((k) => k === null) ? 'Nothing is known yet. Click a box.' : `Given what you know, the probability of a burglar is <b>${num(100 * P[0], P[0] < 0.0995 ? 1 : 0)}%</b>, and that of an earthquake <b>${num(100 * P[1], P[1] < 0.0995 ? 1 : 0)}%</b>.`;
  }, (w) => (w >= 560 ? 300 : 330));
  const hit = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return AT.findIndex((_, i) => Math.abs(place(i)[0] - x) < size[0] / 2 && Math.abs(place(i)[1] - y) < size[1] / 2); }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) >= 0 ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = hit(e); if (i >= 0) turn(i); });
  canvas.after(...NAMES.map((name, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `${name}. Press Enter for yes, again for no, and once more to forget it.`); b.addEventListener('click', () => turn(i)); b.addEventListener('focus', () => { focus = i; redraw(); }); b.addEventListener('blur', () => { focus = -1; redraw(); }); return b; }));
  forget.addEventListener('click', () => { known = NAMES.map(() => null); redraw(); }); ring.addEventListener('click', () => { known = [null, null, 1, null, null]; redraw(); }); radio.addEventListener('click', () => { known = [null, null, 1, null, 1]; redraw(); }); redraw();
}
