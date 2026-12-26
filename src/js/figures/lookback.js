// A small network that writes a date in words, and where it looks at the date for every letter.

import { $, color, onCanvas, rgb, say, slider } from '../kit.js';
import { drawPlane } from '../boats.js';
import { DATES } from '../datebook.js';
import { open, sayDate } from '../reader.js';

const LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MONTHS = 'January February March April May June July August September October November December'.split(' ');
export const daysOf = (y, m) => (m === 2 && y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : LONG[m - 1]), dateOf = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(Math.min(d, daysOf(y, m))).padStart(2, '0')}`;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), W = open(DATES), v = [1865, 11, 26]; let pick = 4, focus = false, date, R, V = null, ready = false, redraw = () => {}; const run = () => { date = dateOf(...v); R = sayDate(W, DATES.inn, DATES.outs, date); pick = Math.min(pick, R.text.length - 1); }; run();
  redraw = onCanvas(canvas, (c, w, h) => {
    const n = R.text.length, X = 24, a = (w - X - 4) / n, u = w >= 560 ? 20 : 18, Y = 24; V = { X, a, n }; say(c, w >= 560 ? 'The date (from top to bottom) and the letters that the network writes (from left to right)' : 'The date downwards, the answer to the right', 4, 9, { size: 11 }); const P = new Float32Array(10 * n); R.looks.forEach((l, t) => l.forEach((q, j) => { P[j * n + t] = q; })); drawPlane(c, P.map(Math.sqrt), [10, n], X, Y, a * n, 10 * u, { ink: rgb('one'), paper: rgb('panel-2') }); c.strokeStyle = color('panel'); c.lineWidth = 1; c.beginPath(); for (let j = 1; j < 10; j++) { c.moveTo(X, Y + j * u); c.lineTo(X + a * n, Y + j * u); } c.stroke();
    c.strokeStyle = color('two'); c.lineWidth = 2.5; c.strokeRect(X + pick * a - 1, Y - 1, a + 2, 10 * u + 2); [...date].forEach((q, j) => { const l = R.looks[pick][j]; say(c, q, 12, Y + (j + 0.5) * u, { align: 'center', size: 14, weight: l > 0.25 ? 600 : 400, ink: l > 0.25 ? 'ink-strong' : 'ink-3' }); });
    const y = Y + 10 * u + 24, size = Math.min(17, a * 1.55); c.font = `500 ${size}px "IBM Plex Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...R.text].forEach((q, t) => { c.fillStyle = color(t === pick ? 'two' : t < pick ? 'ink-strong' : 'ink-3'); c.fillText(q, X + (t + 0.5) * a, y); }); if (focus) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.strokeRect(X + pick * a - 3, y - 13, a + 6, 26); }
    const l = R.looks[pick], o = [...l.keys()].sort((p, q) => l[q] - l[p]), letter = R.text[pick] === ' ' ? 'the space' : `“${R.text[pick]}”`; out.innerHTML = `${date} is “${R.text}”. For ${letter} at the place ${pick + 1}, it looks at the digit or sign “${date[o[0]]}” (place ${o[0] + 1}) with <b>${(100 * l[o[0]]).toFixed(0)}%</b> and at “${date[o[1]]}” (place ${o[1] + 1}) with ${(100 * l[o[1]]).toFixed(0)}%.`;
  }, (w) => 24 + 10 * (w >= 560 ? 20 : 18) + 44);
  const at = (e) => { const r = canvas.getBoundingClientRect(); return Math.min(V.n - 1, Math.max(0, Math.floor((e.clientX - r.left - V.X) / V.a))); }; let held = false; canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'ew-resize'; canvas.addEventListener('pointerdown', (e) => { held = true; canvas.setPointerCapture(e.pointerId); pick = at(e); redraw(); }); canvas.addEventListener('pointermove', (e) => { if (held) { pick = at(e); redraw(); } }); for (const q of ['pointerup', 'pointercancel']) canvas.addEventListener(q, () => { held = false; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Chosen letter. Use the arrow keys to go along the text.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick = (pick + d + R.text.length) % R.text.length; redraw(); }); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  slider(S[0], (q) => { v[0] = q; if (ready) { run(); redraw(); } }); slider(S[1], (q) => { v[1] = q; if (ready) { run(); redraw(); } }, (q) => MONTHS[q - 1]); slider(S[2], (q) => { v[2] = q; if (ready) { run(); redraw(); } }); ready = true; redraw();
}
