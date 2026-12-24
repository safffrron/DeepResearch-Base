// A planet round its sun, computed with four methods, and its energy.

import { $, choices, color, line, motion, num, onCanvas, say, slider, still } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { STEP } from '../waves.js';

const pull = (x, y) => { const r = Math.max(0.02, Math.hypot(x, y)) ** 3; return [-x / r, -y / r]; }, f = (_, [x, y, u, v]) => [u, v, ...pull(x, y)];
export const START = [1, 0, 0, 1.12], energy = ([x, y, u, v]) => (u * u + v * v) / 2 - 1 / Math.hypot(x, y);
/** One step of the size h. The implicit equation is solved with Newton's method. */
export const MOVE = { explicit: (s, h) => STEP.euler(f, 0, s, h), rk4: (s, h) => STEP.rk4(f, 0, s, h), symplectic: ([x, y, u, v], h) => { const [a, b] = pull(x, y), p = u + h * a, q = v + h * b; return [x + h * p, y + h * q, p, q]; }, implicit: (s, h) => { let [x, y] = [s[0] + h * s[2], s[1] + h * s[3]]; for (let k = 0; k < 30; k++) { const [a, b] = pull(x, y), g = [x - s[0] - h * (s[2] + h * a), y - s[1] - h * (s[3] + h * b)], r = Math.max(0.02, Math.hypot(x, y)), r3 = r ** 3, r5 = r ** 5, A = 1 - h * h * ((3 * x * x) / r5 - 1 / r3), B = (-h * h * 3 * x * y) / r5, D = 1 - h * h * ((3 * y * y) / r5 - 1 / r3), q = A * D - B * B; const dx = (D * g[0] - B * g[1]) / q, dy = (A * g[1] - B * g[0]) / q; x -= dx; y -= dy; if (Math.hypot(dx, dy) < 1e-12) break; } const [a, b] = pull(x, y); return [x, y, s[2] + h * a, s[3] + h * b]; } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), again = $('.fig-controls > .button', fig); let how = 'explicit', h = 0.1, S = [START], wait = 0, ready = false, fallen = false; const MAX = 1200, E0 = energy(START); const on = () => { const s = S[S.length - 1]; return !fallen && S.length < MAX && (S.length - 1) * h <= 60 && Math.hypot(s[0], s[1]) < 9; }, step = () => { const s = S[S.length - 1], q = MOVE[how](s, h); if (how === 'implicit' && energy(q) > energy(s) + 1e-9) fallen = true; else S.push(q); }, reset = () => { S = [START]; wait = 0; fallen = false; if (still.matches) while (on()) step(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, H) => {
    const wide = w >= 560, D = wide ? H - 26 : Math.min(w, 270), x1 = wide ? 0 : (w - D) / 2, P = plane([x1, 24, D, D], [-3, 2.6, -2.8, 2.8]), Q = plane([wide ? D + 62 : 36, wide ? 44 : D + 62, w - (wide ? D + 68 : 44), wide ? H - 72 : H - D - 88], [0, 60, -1.1, 0.5]), blue = color('one'), amber = color('two'), grey = color('ink-3'), s = S[S.length - 1]; say(c, 'The orbit', x1, 10, { ink: 'ink-2', size: 13 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.strokeRect(...P.box);
    const a = -1 / (2 * E0), L = START[0] * START[3], e = Math.sqrt(1 + 2 * E0 * L * L); inside(c, P, () => { c.strokeStyle = grey; c.lineWidth = 4; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(P.x(-a * e), P.y(0), (a * D) / 5.6, (a * Math.sqrt(1 - e * e) * D) / 5.6, 0, 0, 7); c.stroke(); c.globalAlpha = 1; c.fillStyle = amber; c.beginPath(); c.arc(...P.at(0, 0), 9, 0, 7); c.fill(); c.strokeStyle = blue; c.lineWidth = 1.5; c.beginPath(); S.slice(-900).forEach((q) => c.lineTo(...P.at(q[0], q[1]))); c.stroke(); c.fillStyle = blue; c.beginPath(); c.arc(...P.at(s[0], s[1]), 6, 0, 7); c.fill(); });
    say(c, 'Its energy over time', Q.box[0] - 32, Q.box[1] - (wide ? 34 : 16), { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 20, 40, 60], ys: [-1, -0.5, 0, 0.5] }); inside(c, Q, () => { c.strokeStyle = grey; c.globalAlpha = 0.6; c.lineWidth = 4; line(c, Q.at(0, E0), Q.at(60, E0)); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); S.forEach((q, i) => { const t = i * h; if (t <= 60) c.lineTo(Q.x(t), Math.max(-500, Math.min(1500, Q.y(energy(q))))); }); c.stroke(); });
    const E = energy(s), r = Math.hypot(s[0], s[1]), turns = S.reduce((n, q, i) => n + (i && S[i - 1][1] < 0 && q[1] >= 0 ? 1 : 0), 0); out.innerHTML = `Time ${num((S.length - 1) * h, 0)}, ${turns} ${turns === 1 ? 'round' : 'rounds'}. The energy was ${num(E0, 3)}, and now it is <b>${num(E, 3)}</b>. ${fallen ? 'The planet has <b>fallen into the sun</b>.' : r > 6 || E > 0 ? 'The planet is <b>lost</b>.' : ''}`;
  }, (w) => (w >= 560 ? 330 : Math.min(w, 270) + 210));
  motion(canvas, (dt) => { if (!on()) return; wait += dt * 3.2; let n = 0; while (wait >= h && n++ < 200 && on()) { wait -= h; step(); } if (n) redraw(); });
  choices($('.seg', fig), how, (v) => { how = v; reset(); redraw(); }); slider($('.slider', fig), (v) => { h = v / 200; reset(); if (ready) redraw(); }, (v) => num(v / 200, 3)); again.addEventListener('click', () => { reset(); redraw(); }); ready = true; reset(); redraw();
}
