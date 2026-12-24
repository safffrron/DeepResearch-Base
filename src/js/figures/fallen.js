// Sixteen neurons over a cloud of points, each a line with an active side. Steps that are too large throw some of them out.

import { $, choices, color, line, motion, num, onCanvas, say, slider } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { accuracy, gradient, hot, learner, network } from '../net.js';

const M = 16, STEPS = 300;
/** Four heaps, two of each kind, in opposite corners. */
export const DATA = (() => { const r = randomFrom('fallen'), g = normal(r), X = [], Y = []; for (let i = 0; i < 120; i++) { const q = i % 4; X.push(Float64Array.from([(q < 2 ? -0.9 : 0.9) + 0.35 * g(), (q % 2 ? -0.9 : 0.9) + 0.35 * g()])); Y.push(q === 0 || q === 3 ? 1 : 0); } return { X, Y }; })();
const T = DATA.Y.map((y) => hot(y, 2));
export const fresh = (bend, random) => { const net = network([2, M, 2], bend, random); net.b[0].forEach((_, i) => { net.b[0][i] = 1.6 * (random() - 0.5); }); return net; };
/** Which neurons are off for every point. */
export const silent = (net) => Array.from({ length: M }, (_, j) => DATA.X.every((x) => x[0] * net.W[0][j] + x[1] * net.W[0][M + j] + net.b[0][j] <= 0));
export const step = (net, L) => { const q = gradient(net, DATA.X, T); L.step(q.G); return q.loss; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [go, again] = fig.querySelectorAll('.fig-controls > .button'), size = (v) => 0.05 * 400 ** (v / 100); let bend = 'relu', rate = 1, net = null, L = null, t = 0, curve = [], running = false, ready = false; const start = () => { net = fresh(bend, Math.random); L = learner(net, { rate }); t = 0; curve = []; redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!net) return; const wide = w >= 560, S = wide ? w * 0.6 : w, H = wide ? h : 260, k = Math.min(S / 5.6, H / 4.6), P = plane([0, 0, S, H], [-S / 2 / k, S / 2 / k, -H / 2 / k, H / 2 / k]), off = silent(net); c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(0.5, 0.5, S - 1, H - 1);
    inside(c, P, () => { DATA.X.forEach((x, i) => { c.fillStyle = color(DATA.Y[i] ? 'two' : 'one'); c.globalAlpha = 0.6; c.beginPath(); c.arc(...P.at(...x), 3.2, 0, 7); c.fill(); }); c.globalAlpha = 1; let far = 0; for (let j = 0; j < M; j++) { const a = net.W[0][j], b = net.W[0][M + j], n = Math.hypot(a, b) || 1e-12, d = -net.b[0][j] / n, q = [(d * a) / n, (d * b) / n], u = [-b / n, a / n]; if (Math.abs(d) > Math.hypot(S, H) / 2 / k) { far++; continue; } c.strokeStyle = color(off[j] ? 'four' : 'ink-2'); c.lineWidth = off[j] ? 2.5 : 1.4; c.globalAlpha = off[j] ? 1 : 0.75; line(c, P.at(q[0] - 9 * u[0], q[1] - 9 * u[1]), P.at(q[0] + 9 * u[0], q[1] + 9 * u[1])); line(c, P.at(...q), P.at(q[0] + (0.22 * a) / n, q[1] + (0.22 * b) / n)); } c.globalAlpha = 1; if (far) say(c, `${far} ${far === 1 ? 'line is' : 'lines are'} outside of the picture`, S - 8, H - 10, { align: 'right', size: 11 }); });
    const box = wide ? [S + 40, 26, w - S - 52, h - 58] : [34, H + 32, w - 46, h - H - 58], top = Math.max(1, ...curve.map((l) => Math.min(6, l))), Y = (l) => box[1] + box[3] * (1 - Math.min(top, l) / top); say(c, 'Loss', box[0] - 24, box[1] - 13, { size: 11 }); for (const v of [0, Math.LN2]) { c.strokeStyle = color(v ? 'ink-3' : 'ink-3'); c.lineWidth = 1; c.setLineDash(v ? [4, 4] : []); line(c, [box[0], Y(v)], [box[0] + box[2], Y(v)]); say(c, v ? 'ln 2' : '0', box[0] - 6, Y(v), { align: 'right', size: 11 }); } c.setLineDash([]); if (curve.length > 1) { c.strokeStyle = color('four'); c.lineWidth = 2; c.beginPath(); curve.forEach((l, i) => c.lineTo(box[0] + (box[2] * i) / STEPS, Y(l))); c.stroke(); } say(c, `${STEPS} steps`, box[0] + box[2], box[1] + box[3] + 14, { align: 'right', size: 11 });
    const n = off.filter(Boolean).length, right = accuracy(net, DATA.X, DATA.Y); go.textContent = running ? 'Stop' : t && t < STEPS ? 'Go on' : 'Train'; go.disabled = t >= STEPS; out.innerHTML = `${t ? `After ${t} steps, ` : 'Before training, '}<b>${n} of 16 neurons</b> ${n === 1 ? 'is' : 'are'} silent for all points, and ${num(100 * right, 0)}% of the points are on the right side.${n === M ? ' <b>The whole network is dead.</b>' : ''}`;
  }, (w) => (w >= 560 ? 330 : 430));
  const film = motion(canvas, () => { if (!running) return; for (let i = 0; i < 3 && t < STEPS; i++) { const l = step(net, L); curve.push(Number.isFinite(l) ? l : 6); t++; } if (t >= STEPS) { running = false; film.stop(); } redraw(); }); film.stop(); const halt = () => { running = false; film.stop(); };
  go.addEventListener('click', () => { if (running) halt(); else { running = true; film.go(); } redraw(); }); again.addEventListener('click', () => { halt(); start(); }); choices($('.seg', fig), bend, (v) => { bend = v === 'leaky' ? 'strong' : v; halt(); start(); }); slider($('.slider', fig), (v) => { rate = size(v); if (ready) { halt(); start(); } }, (v) => num(size(v), size(v) < 1 ? 2 : 1)); ready = true; start();
}
