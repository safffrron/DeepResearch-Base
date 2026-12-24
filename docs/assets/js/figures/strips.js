// Two equations whose right sides aren't known exactly: two strips, and the region in which they cross.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The rows are unit vectors with this angle between them. The condition number, and the largest distance of a solution from the middle. */
export function crossing(angle, delta) { const t = (angle * Math.PI) / 180; return { kappa: Math.sqrt((1 + Math.abs(Math.cos(t))) / (1 - Math.abs(Math.cos(t)))), far: delta / Math.sin(t / 2) }; }
/** Solves the two equations with the right sides b, where the second row is turned by the angle against the first. */
export function solution(angle, [b1, b2], base = 0) { const t = (angle * Math.PI) / 180, [p, q] = [Math.cos(base), Math.sin(base)], [r, s] = [Math.cos(base + t), Math.sin(base + t)], det = p * s - q * r; return [(b1 * s - q * b2) / det, (p * b2 - b1 * r) / det]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sa, su] = fig.querySelectorAll('.slider'), random = randomFrom('two strips'), cloud = [...Array(260)].map(() => [2 * random() - 1, 2 * random() - 1]); let angle = 60, delta = 0.16, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = Math.min(h / 3.1, w / 3.1), base = Math.PI / 2 - (angle * Math.PI) / 360, at = ([x, y]) => [w / 2 + s * x, h / 2 - s * y], inks = ['one', 'three'];
    [base, base + (angle * Math.PI) / 180].forEach((a, i) => { const n = [Math.cos(a), Math.sin(a)], d = [-n[1], n[0]], L = 9; c.fillStyle = color(inks[i]); c.globalAlpha = 0.16; c.beginPath(); for (const [k, m] of [[-L, -1], [L, -1], [L, 1], [-L, 1]]) c.lineTo(...at([k * d[0] + m * delta * n[0], k * d[1] + m * delta * n[1]])); c.fill(); c.globalAlpha = 1; c.strokeStyle = color(inks[i]); c.lineWidth = 2; line(c, at([-L * d[0], -L * d[1]]), at([L * d[0], L * d[1]])); });
    const corner = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((m) => at(solution(angle, m.map((k) => k * delta), base))); c.fillStyle = color('two'); c.globalAlpha = 0.4; c.beginPath(); corner.forEach((p) => c.lineTo(...p)); c.fill(); c.globalAlpha = 1; c.strokeStyle = color('two'); c.lineWidth = 1.5; c.closePath(); c.stroke();
    c.fillStyle = color('ink-2'); c.globalAlpha = 0.6; for (const m of cloud) { const [x, y] = at(solution(angle, m.map((k) => k * delta), base)); c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(w / 2, h / 2, 4, 0, 7); c.fill();
    const { kappa, far } = crossing(angle, delta); out.innerHTML = `Condition number <b>${num(kappa, 1)}</b>. The right sides are known up to ±${num(delta, 2)}, and the solution can lie up to <b>${num(far, 2)}</b> away from the middle${far / delta > 3 ? `, ${num(far / delta, 0)} times as much` : ''}.`;
  }, (w) => (w >= 560 ? 300 : 260));
  slider(sa, (v) => { angle = v; if (ready) redraw(); }, (v) => `${v}°`); slider(su, (v) => { delta = v / 100; if (ready) redraw(); }, (v) => `±${num(v / 100, 2)}`); ready = true; redraw();
}
