// t-SNE at work on 500 handwritten digits.

import { $, clamp, color, handles, lerp, motion, num, onCanvas, say, slider } from '../kit.js';
import { drawPicture, LABELS } from '../handwriting.js';
import { normal } from '../linalg.js';
import { css, hues } from '../hues.js';
import { affinities, far2, mapper, range } from '../structure.js';
import { basis } from './strokes.js';

export const STEPS = 700; let near = null;
/** The ten nearest neighbours of every picture among the 500, by all 64 pixels. */
const true10 = () => { if (!near) { const X = basis().X; near = X.map((x, i) => ten((j) => far2(x, X[j]), i)); } return near; };
const ten = (d, i) => { const best = []; for (let j = 0; j < 500; j++) { if (j === i) continue; const v = d(j); if (best.length < 10 || v < best[9][0]) { let k = best.length; while (k && best[k - 1][0] > v) k--; best.splice(k, 0, [v, j]); if (best.length > 10) best.pop(); } } return best.map((b) => b[1]); };
/** For a map Y = [x0, y0, x1, ...]: the share of the ten nearest neighbours that are right, and the share of the pictures whose nearest neighbour on the map has the same label. */
export function judge(Y) { let a = 0, b = 0; const T = true10(); for (let i = 0; i < 500; i++) { const l = ten((j) => (Y[2 * i] - Y[2 * j]) ** 2 + (Y[2 * i + 1] - Y[2 * j + 1]) ** 2, i); a += l.filter((j) => T[i].includes(j)).length / 5000; b += (LABELS[l[0]] === LABELS[i]) / 500; } return [a, b]; }
/** The first map: the first two principal components, or random places. Both tiny, as t-SNE wants them. */
export function begin(kind, random = Math.random) { const B = basis(); if (kind === 'chance') { const g = normal(random); return Float64Array.from({ length: 1000 }, () => 1e-4 * g()); } const s = Math.sqrt(B.values[0]), Y = new Float64Array(1000); B.X.forEach((x, i) => { for (let k = 0; k < 2; k++) { let v = 0; for (let j = 0; j < 64; j++) v += (x[j] - B.mean[j]) * B.vectors[k][j]; Y[2 * i + k] = (1e-4 * v) / s; } }); return Y; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [go, chance, show] = fig.querySelectorAll('.fig-controls > .button'), many = (v) => Math.round(2 * 100 ** (v / 100)); let goal = many(55), P = null, known = 0, kind = 'plane', M = null, score = null, scale = 0, labels = false, running = false, timer = 0, glass = null, W = 0, H = 0, ready = false;
  const hand = { name: 'The glass', at: () => (glass ? [glass[0] * W, glass[1] * H] : [-999, -999]), move(px, py) { glass = [clamp(px / W, 0, 1), clamp(py / H, 0, 1)]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!M) return; [W, H] = [w, h]; glass ??= [0.7, 0.4]; const Y = M.Y, B = basis(), I = hues(); let far = 0; for (let i = 0; i < 500; i++) far = Math.max(far, Math.abs(Y[2 * i]) / (w / 2 - 14), Math.abs(Y[2 * i + 1]) / (h / 2 - 14)); const want = 1 / far; scale = scale && running ? lerp(scale, want, 0.25) : want; const s = Math.min(scale, want), at = (i) => [w / 2 + s * Y[2 * i], h / 2 - s * Y[2 * i + 1]], R = w >= 560 ? 62 : 48, g = hand.at();
    c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(0.5, 0.5, w - 1, h - 1); for (let i = 0; i < 500; i++) { const q = at(i); c.fillStyle = labels ? css(I[LABELS[i]]) : color('ink-2'); c.globalAlpha = labels ? 0.9 : 0.6; c.beginPath(); c.arc(...q, w >= 560 ? 3 : 2.3, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (labels) range(10).forEach((d) => { const l = range(500).filter((i) => LABELS[i] === d), mid = [0, 1].map((k) => { const v = l.map((i) => at(i)[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; }); c.fillStyle = color('panel'); c.globalAlpha = 0.85; c.beginPath(); c.arc(...mid, 11, 0, 7); c.fill(); c.globalAlpha = 1; say(c, String(d), mid[0], mid[1] + 0.5, { align: 'center', size: 16, weight: 600, ink: 'ink-strong' }); });
    c.save(); c.beginPath(); c.arc(...g, R, 0, 7); c.fillStyle = color('panel'); c.fill(); c.clip(); const z = 3.4, size = w >= 560 ? 18 : 14; for (let i = 0; i < 500; i++) { const q = at(i), x = g[0] + (q[0] - g[0]) * z, y = g[1] + (q[1] - g[1]) * z; if (Math.hypot(x - g[0], y - g[1]) > R + size) continue; c.fillStyle = color('panel'); c.fillRect(x - size / 2 - 1, y - size / 2 - 1, size + 2, size + 2); drawPicture(c, B.X[i], x - size / 2, y - size / 2, size, labels ? css(I[LABELS[i]]) : color('ink-strong'), { high: 13 }); } c.restore(); c.strokeStyle = color('ink-strong'); c.lineWidth = hand.focused ? 4 : 2.5; c.beginPath(); c.arc(...g, R, 0, 7); c.stroke();
    go.textContent = running ? 'Stop' : M.t === 0 ? 'Start' : M.t < STEPS ? 'Go on' : 'Start again'; show.setAttribute('aria-pressed', labels); const first = M.t === 0 ? (kind === 'plane' ? 'The first two principal components.' : 'Random places.') : `${M.t} of ${STEPS} steps${M.t < 150 ? ', with an extra strong pull' : ''}.`; out.innerHTML = `${first} Of the ten nearest neighbours of a digit, <b>${num(100 * score[0], 0)}%</b> are among the ten nearest on this map.${labels ? ` The nearest neighbour on the map has the same label in <b>${num(100 * score[1], 0)}%</b> of the cases.` : ''}`;
  }, (w) => (w >= 560 ? 440 : w * 1.05));
  const film = motion(canvas, () => { if (!running) return; const end = performance.now() + 14; let n = 0; while (M.t < STEPS && n < 8 && (n < 1 || performance.now() < end)) { M.step(); n++; if (M.t % 50 === 0) score = judge(M.Y); } if (M.t >= STEPS) { running = false; film.stop(); score = judge(M.Y); scale = 0; } redraw(); }); film.stop();
  const reset = () => { M = mapper(P ?? new Float32Array(250000), begin(kind)); score = judge(M.Y); scale = 0; }, run = () => { if (known !== goal) { P = affinities(basis().X, goal); known = goal; } if (M.t === 0 || M.t >= STEPS || M.P !== P) { M = mapper(P, begin(kind)); M.P = P; score = judge(M.Y); scale = 0; } running = true; film.go(); redraw(); };
  go.addEventListener('click', () => { if (running) { running = false; film.stop(); redraw(); return; } if (M.t >= STEPS) kind = 'plane'; run(); }); chance.addEventListener('click', () => { kind = 'chance'; reset(); run(); }); show.addEventListener('click', () => { labels = !labels; redraw(); }); handles(canvas, [hand]);
  slider($('.slider', fig), (v) => { goal = many(v); if (!ready) return; clearTimeout(timer); const busy = running || M.t > 0; timer = setTimeout(() => { running = false; film.stop(); reset(); if (busy) run(); else redraw(); }, 160); }, (v) => String(many(v))); reset(); ready = true; redraw();
}
