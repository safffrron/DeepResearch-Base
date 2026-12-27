// Bulbs in a circle. In each step one looks at a bulb, and if it's on, one switches the next one over. Every step can be undone, so the beginning comes back.

import { $, $$, color, motion, onCanvas, say, slider } from '../kit.js';

/** Step t (from 0): look at the bulb t, and switch the one after it over if it's on. */
export const step = (s, t) => { const n = s.length, r = [...s]; if (s[t % n]) r[(t + 1) % n] ^= 1; return r; };
/** The state before step t, given the state after it. */
export const undo = step;
/** After how many steps all bulbs are on again, or null if it takes more than `most`. */
export function period(n, most = 200000) { let s = new Array(n).fill(1); for (let t = 0; t < most; t++) { s = step(s, t); if (s.every((v) => v)) return t + 1; } return null; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, run, again] = $$('.fig-controls > .button', fig); let n = 8, s = [], t = 0, rows = [], m = { on: false, stop() {}, go() {} }, clock = 0, ready = false, redraw = () => {};
  const reset = () => { s = new Array(n).fill(1); t = 0; rows = [[...s]]; m.stop(); }, done = () => t > 0 && s.every((v) => v), go = () => { s = step(s, t); t++; if (t % n === 0 || done()) rows.push([...s]); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, D = wide ? 250 : 220, cx = wide ? D / 2 + 6 : w / 2, cy = D / 2 + 2, R = D / 2 - 26, r = Math.min(16, (Math.PI * R) / n - 2), at = (i, q = R) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; };
    s.forEach((v, i) => { const [x, y] = at(i); if (v) { c.fillStyle = color('two'); c.globalAlpha = 0.22; c.beginPath(); c.arc(x, y, r * 1.45, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = color(v ? 'two' : 'panel-2'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.stroke(); say(c, String(i + 1), x, y + 0.5, { align: 'center', size: Math.min(12, r * 0.85), weight: 600, ink: v ? 'panel' : 'ink-3' }); }); const [px, py] = at(t % n, R - r - 9), a = -Math.PI / 2 + ((t % n) * 2 * Math.PI) / n; c.fillStyle = color('one'); c.beginPath(); c.moveTo(px + 7 * Math.cos(a), py + 7 * Math.sin(a)); c.lineTo(px - 6 * Math.cos(a - 0.9), py - 6 * Math.sin(a - 0.9)); c.lineTo(px - 6 * Math.cos(a + 0.9), py - 6 * Math.sin(a + 0.9)); c.fill(); say(c, String(t), cx, cy - 6, { align: 'center', size: 26, weight: 600, ink: 'ink-strong' }); say(c, 'steps', cx, cy + 16, { align: 'center', size: 12 });
    const X = wide ? D + 60 : 20, Y = wide ? 26 : D + 34, W = Math.min(w - X - 12, 24 * n), room = wide ? 218 : 150, q = Math.max(3, Math.min(14, room / Math.max(rows.length, 8))), fit = Math.floor(room / q), show = rows.slice(-fit), u = W / n; say(c, rows.length > fit ? 'The last rounds, one row for each' : 'Every round is a row', X, Y - 13, { size: 11.5, ink: 'ink-2' }); show.forEach((row, k) => row.forEach((v, i) => { c.fillStyle = color(v ? 'two' : 'panel-2'); c.fillRect(X + i * u, Y + k * q, u - 1, q - (q > 5 ? 1 : 0.3)); }));
    out.innerHTML = done() ? `<b>All bulbs are on again after ${t.toLocaleString('en-US')} steps.</b>` : t === 0 ? 'All bulbs are on. The arrow shows the bulb that you look at next. If it’s on, the next one is switched over.' : `${s.filter((v) => v).length} of ${n} bulbs are on. They can never all be off: before such a state all would have been off as well.`; run.textContent = m.on ? 'Stop' : 'Run'; one.disabled = run.disabled = done(); again.disabled = !t;
  }, (w) => (w >= 560 ? 256 : 220 + 34 + 158));
  m = motion(canvas, (dt) => { clock += dt * Math.min(4000, 12 + t * 1.6); let k = 0; while (clock >= 1 && k < 400) { clock--; k++; if (!done()) go(); else { m.stop(); clock = 0; } } if (done()) m.stop(); redraw(); }); m.stop();
  slider($('.slider', fig), (v) => { n = v; reset(); if (ready) redraw(); }, (v) => String(v)); one.addEventListener('click', () => { if (!done()) go(); redraw(); }); run.addEventListener('click', () => { if (m.on) m.stop(); else m.go(); redraw(); }); again.addEventListener('click', () => { reset(); redraw(); }); ready = true; redraw();
}
