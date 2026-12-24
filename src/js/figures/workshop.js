// A small network that learns to separate points in the plane.

import { $, $$, choices, color, line, motion, num, onCanvas, printDots, rgb, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { grain } from '../grain.js';
import { accuracy, gradient, hot, learner, network, predict, weights } from '../net.js';

const EACH = 80;
/** Two kinds of points in the square from -1 to 1: { X, Y }. */
export function points(kind) {
  const r = randomFrom(`workshop ${kind}`), g = normal(r), X = [], Y = []; for (let i = 0; i < 2 * EACH; i++) {
    const y = i % 2; let p; if (kind === 'ring') { const t = 2 * Math.PI * r(), a = y ? 0.75 + 0.05 * g() : 0.34 * Math.sqrt(r()); p = [a * Math.cos(t), a * Math.sin(t)]; } else if (kind === 'arms') { const t = Math.PI * r(); p = y ? [0.28 - 0.62 * Math.cos(t) + 0.05 * g(), 0.16 - 0.62 * Math.sin(t) + 0.05 * g()] : [-0.28 + 0.62 * Math.cos(t) + 0.05 * g(), -0.16 + 0.62 * Math.sin(t) + 0.05 * g()]; } else { const u = 0.12 + 0.88 * Math.sqrt(r()), t = 1.55 * Math.PI * u * 1.9 + y * Math.PI; p = [0.92 * u * Math.cos(t) + 0.015 * g(), 0.92 * u * Math.sin(t) + 0.015 * g()]; }
    X.push(Float64Array.from(p)); Y.push(y);
  }
  return { X, Y };
}
const MOST = 2500;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [data, bends] = $$('.seg', fig), [sn, sl] = fig.querySelectorAll('.slider'), [go, fresh] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'ring', bend = 'relu', width = 8, depth = 2, D = points(kind), net = null, L = null, t = 0, curve = [], dots = null, running = false, ready = false; const T = () => D.Y.map((y) => hot(y, 2));
  const start = () => { net = network([2, ...new Array(depth).fill(width), 2], bend, Math.random, { last: 0.5 }); if (bend !== 'none') net.b.slice(0, -1).forEach((b) => b.forEach((_, i) => { b[i] = 0.4 * (Math.random() - 0.5); })); L = learner(net, { rate: 0.01, adam: true }); t = 0; curve = []; redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!net) return; const wide = w >= 560, S = wide ? h : w, P = plane([0, 0, S, S], [-1.08, 1.08, -1.08, 1.08]), G = 40, grid = []; for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) grid.push(predict(net, [-1.08 + (2.16 * i) / G, 1.08 - (2.16 * j) / G])[1]);
    if (dots) printDots(c, dots, [0, 0, S, S], (u, v) => { const x = u * G, y = v * G, i = Math.min(G - 1, Math.floor(x)), j = Math.min(G - 1, Math.floor(y)), a = x - i, b = y - j, k = j * (G + 1) + i, p = (grid[k] * (1 - a) + grid[k + 1] * a) * (1 - b) + (grid[k + G + 1] * (1 - a) + grid[k + G + 2] * a) * b; return [0.04 + 0.27 * Math.abs(2 * p - 1), p > 0.5 ? 1 : 0]; }, [rgb('one'), rgb('two')], 2);
    D.X.forEach((x, i) => { c.fillStyle = color(D.Y[i] ? 'two' : 'one'); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.beginPath(); c.arc(...P.at(...x), wide ? 4.2 : 3.6, 0, 7); c.fill(); c.stroke(); });
    const box = wide ? [S + 44, 26, w - S - 56, h - 62] : [34, S + 32, w - 46, h - S - 62], top = 0.8, X = (s) => box[0] + (box[2] * s) / MOST, Y = (l) => box[1] + box[3] * (1 - Math.min(top, l) / top); say(c, 'Loss', box[0] - 24, box[1] - 13, { size: 11 }); c.lineWidth = 1; for (const v of [0, 0.2, 0.4, 0.6]) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); line(c, [box[0], Y(v)], [box[0] + box[2], Y(v)]); say(c, String(v), box[0] - 6, Y(v), { align: 'right', size: 11 }); } say(c, 'Steps', box[0] + box[2], box[1] + box[3] + 14, { align: 'right', size: 11 }); for (const v of [0, 1000, 2000]) say(c, v.toLocaleString('en-GB'), X(v), box[1] + box[3] + 14, { align: v ? 'center' : 'left', size: 11 }); if (curve.length > 1) { c.strokeStyle = color('four'); c.lineWidth = 2; c.beginPath(); for (const [s, l] of curve) c.lineTo(X(s), Y(l)); c.stroke(); }
    const l = gradientless(), right = accuracy(net, D.X, D.Y); go.textContent = running ? 'Stop' : t === 0 ? 'Train' : t < MOST ? 'Go on' : 'Train'; go.disabled = t >= MOST; out.innerHTML = `${t ? `${t.toLocaleString('en-GB')} steps.` : 'Before the first step.'} The loss is <b>${num(l, 3)}</b>, and <b>${num(100 * right, 0)}%</b> of the points are on the right side. The network has ${weights(net)} weights.${bend === 'none' ? ' Without a bend it is a single straight cut.' : ''}`;
  }, (w) => (w >= 560 ? 330 : w + 170));
  const gradientless = () => gradient(net, D.X, T()).loss, film = motion(canvas, () => { if (!running) return; const end = performance.now() + 9, Y = T(); let n = 0; while (t < MOST && n < 30 && (n < 2 || performance.now() < end)) { const { G, loss } = gradient(net, D.X, Y); L.step(G); if (t % 10 === 0) curve.push([t, loss]); t++; n++; } if (t >= MOST) { running = false; film.stop(); } redraw(); }); film.stop();
  const halt = () => { running = false; film.stop(); }; go.addEventListener('click', () => { if (running) halt(); else { running = true; film.go(); } redraw(); }); fresh.addEventListener('click', () => { const on = running; start(); if (!on) { running = true; film.go(); redraw(); } }); const change = () => { if (!ready) return; halt(); D = points(kind); start(); };
  choices(data, kind, (v) => { kind = v; change(); }); choices(bends, bend, (v) => { bend = v; change(); }); slider(sn, (v) => { width = v; change(); }); slider(sl, (v) => { depth = v; change(); }); ready = true; grain().then((d) => { dots = d; redraw(); }); start();
}
