// A turning wheel, and what a film shows of it.

import { $, $$, color, line, motion, num, onCanvas, say, slider, still } from '../kit.js';
import { axes, plane } from '../plane.js';

/** The slowest frequency that has the same values at all times n / rate. */
export const alias = (f, rate) => { const a = f - rate * Math.round(f / rate); return Math.abs(a + rate / 2) < 1e-9 ? rate / 2 : a; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = $$('.slider', fig), button = $('.fig-controls > .button', fig); let f = 1.5, rate = 4, t = 0, angle = 0.1, shot = 0.1, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = wide ? 74 : 56, top = 2 * R + 44, amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'), blue = color('one'), a = alias(f, rate), wheel = (cx, turns, hue, title) => { const cy = 24 + R; say(c, title, cx, 9, { align: 'center', ink: 'ink-2', size: 13 }); c.lineWidth = 5; c.strokeStyle = ink; c.beginPath(); c.arc(cx, cy, R - 3, 0, 7); c.stroke(); c.lineWidth = 1.5; c.globalAlpha = 0.35; for (let k = 0; k < 5; k++) { const g = 2 * Math.PI * (turns + k / 5); line(c, [cx, cy], [cx + (R - 6) * Math.sin(g), cy - (R - 6) * Math.cos(g)]); } c.globalAlpha = 1; const g = 2 * Math.PI * turns, p = [cx + (R - 14) * Math.sin(g), cy - (R - 14) * Math.cos(g)]; c.strokeStyle = hue; c.lineWidth = 3; line(c, [cx, cy], p); c.fillStyle = hue; c.beginPath(); c.arc(...p, 8, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill(); };
    wheel(w * (wide ? 0.3 : 0.25), angle, blue, 'The wheel'); wheel(w * (wide ? 0.7 : 0.75), shot, amber, 'In the film'); const P = plane([0, top + 6, w, h - top - 28], [0, 2, -1.15, 1.15]); axes(c, P, { xs: [0, 0.5, 1, 1.5, 2], ys: [0], fy: null }); const curve = (q, hue, width, al) => { c.strokeStyle = hue; c.lineWidth = width; c.globalAlpha = al; c.beginPath(); for (let i = 0; i <= 900; i++) { const u = (2 * i) / 900; c.lineTo(P.x(u), P.y(Math.sin(2 * Math.PI * q * u))); } c.stroke(); c.globalAlpha = 1; }; curve(f, blue, 2, 0.35); curve(a, amber, 2.75, 1); for (let n = 0; n <= 2 * rate + 1e-9; n++) { const u = n / rate; c.fillStyle = ink; c.beginPath(); c.arc(P.x(u), P.y(Math.sin(2 * Math.PI * f * u)), 4.5, 0, 7); c.fill(); }
    out.innerHTML = `The wheel turns ${num(f, 2)} times per second. In the film it ${Math.abs(a) < 0.005 ? '<b>stands still</b>' : Math.abs(a - f) < 1e-6 ? 'does the same' : a > 0 ? `seems to turn only <b>${num(a, 2)}</b> times` : `seems to turn <b>backwards</b>, ${num(-a, 2)} times per second`}. ${f < rate / 2 ? `The rate, ${rate} pictures, is more than twice as fast.` : `Half the rate is ${num(rate / 2, 1)}, and the wheel is faster than that.`}`;
  }, (w) => (w >= 560 ? 350 : 310));
  const m = motion(canvas, (dt) => { t += dt; angle = (angle + dt * f) % 1; while (t >= 1 / rate) { t -= 1 / rate; shot = angle - f * t; } redraw(); }); if (still.matches) button.textContent = 'Go on'; button.addEventListener('click', () => { if (m.on) m.stop(); else m.go(); button.textContent = m.on ? 'Stop' : 'Go on'; });
  slider(A, (v) => { f = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { rate = v; if (ready) redraw(); }); ready = true; redraw();
}
