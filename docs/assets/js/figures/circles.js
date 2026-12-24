// A closed curve as a sum of turning arrows.

import { $, choices, color, line, motion, onCanvas, slider, still } from '../kit.js';
import { arm, cabs, cadd, cmul, fft } from '../waves.js';

const N = 512, mirrored = (half) => [...half, ...half.slice(0, -1).reverse().slice(0, -1).map(([x, y]) => [-x, y]), [-half[0][0], half[0][1]]];
const head = [...Array(25)].map((_, i) => { const a = 0.35 - (2 * Math.PI * (i + 0.6)) / 26; return [-0.22 + 0.36 * Math.cos(a) * Math.cos(0.35) - 0.25 * Math.sin(a) * Math.sin(0.35), -0.72 + 0.36 * Math.cos(a) * Math.sin(0.35) + 0.25 * Math.sin(a) * Math.cos(0.35)]; });
export const CURVES = {
  leaf: mirrored([[0.03, -1], [0.05, -0.5], [0.45, -0.6], [0.38, -0.42], [0.9, -0.12], [0.76, -0.02], [0.84, 0.26], [0.58, 0.18], [0.52, 0.32], [0.26, 0.08], [0.38, 0.62], [0.2, 0.55], [0, 0.98]]),
  note: [[0.04, 0.98], [0.13, 0.98], [0.17, 0.72], [0.42, 0.45], [0.55, 0.14], [0.45, -0.22], [0.46, 0.08], [0.33, 0.27], [0.13, 0.4], [0.13, -0.6], ...head, [0.04, -0.46]],
  square: [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
};
/** N points on a closed polygon, equally far apart along it. */
export function sampled(poly, n = N) { const len = poly.map((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), all = len.reduce((a, b) => a + b, 0), out = []; let i = 0, done = 0; for (let k = 0; k < n; k++) { const s = (all * k) / n; while (i < poly.length - 1 && done + len[i] < s) done += len[i++]; const p = poly[i], q = poly[(i + 1) % poly.length], t = len[i] ? (s - done) / len[i] : 0; out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } return out; }
/** The arrows of a curve, the largest first: their numbers of turns and their coefficients. The mean is given apart. */
export function arrows(z) { const X = fft(z).map(([a, b]) => [a / z.length, b / z.length]), list = X.map((c, k) => ({ n: k < z.length / 2 ? k : k - z.length, c })); return { mean: list[0].c, list: list.slice(1).sort((p, q) => cabs(q.c) - cabs(p.c)) }; }
export const tip = ({ mean, list }, K, t) => list.slice(0, K).reduce((s, { n, c }) => cadd(s, cmul(c, arm(n * t))), mean);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let kind = 'leaf', K = 9, t = 0.3, own = null, stroke = null, A = null, path = [], view = [0, 0, 1], ready = false; const paths = {};
  const prepare = () => { const poly = kind === 'own' ? own : CURVES[kind]; if (!poly) { A = null; return; } A = paths[kind] && kind !== 'own' ? paths[kind] : (paths[kind] = { z: sampled(poly) }); A.all ??= arrows(A.z); path = [...Array(601)].map((_, i) => tip(A.all, K, i / 600)); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = Math.min(h / 2.3, w / 2.3), at = ([x, y]) => [w / 2 + s * x, h / 2 - s * y], blue = color('one'), grey = color('ink-3'), ink = color('ink-strong'); view = [w / 2, h / 2, s];
    if (stroke) { c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); stroke.forEach((p) => c.lineTo(...at(p))); c.stroke(); out.textContent = 'Let go to close the curve.'; return; } if (!ready) prepare(); if (!A) { c.strokeStyle = grey; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.strokeRect(w / 2 - s, h / 2 - s, 2 * s, 2 * s); c.setLineDash([]); out.textContent = 'Draw a closed curve with one stroke.'; return; }
    c.strokeStyle = grey; c.globalAlpha = 0.45; c.lineWidth = 5; c.beginPath(); A.z.forEach((p) => c.lineTo(...at(p))); c.closePath(); c.stroke(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); path.slice(0, Math.floor(t * 600) + 1).forEach((p) => c.lineTo(...at(p))); c.stroke(); c.globalAlpha = 0.3; c.beginPath(); path.slice(Math.floor(t * 600)).forEach((p) => c.lineTo(...at(p))); c.stroke(); c.globalAlpha = 1;
    let p = A.all.mean; A.all.list.slice(0, K).forEach(({ n, c: a }, i) => { const q = cadd(p, cmul(a, arm(n * t))), r = cabs(a) * s; if (r > 3) { c.strokeStyle = grey; c.globalAlpha = 0.5; c.lineWidth = 1; c.beginPath(); c.arc(...at(p), r, 0, 7); c.stroke(); c.globalAlpha = 1; } c.strokeStyle = ink; c.lineWidth = i < 6 ? 2 : 1.25; line(c, at(p), at(q)); p = q; }); c.fillStyle = color('four'); c.beginPath(); c.arc(...at(p), 5, 0, 7); c.fill();
    const far = Math.max(...A.z.map((q, i) => { const g = tip(A.all, K, i / N); return i % 4 ? 0 : Math.hypot(q[0] - g[0], q[1] - g[1]); })), big = A.all.list[0]; out.innerHTML = `${K} ${K === 1 ? 'arrow' : 'arrows'}. The drawing is at most <b>${(50 * far).toFixed(1)}%</b> of the picture away from the curve. The longest arrow turns ${big.n > 0 ? 'left' : 'right'} ${Math.abs(big.n) === 1 ? 'once' : `${Math.abs(big.n)} times`} per round.`;
  }, (w) => (w >= 560 ? 370 : 300));
  const m = motion(canvas, (dt) => { if (!A || stroke) return; t = (t + dt / 10) % 1; redraw(); }); if (still.matches) button.textContent = 'Go on'; button.addEventListener('click', () => { if (m.on) m.stop(); else m.go(); button.textContent = m.on ? 'Stop' : 'Go on'; });
  const where = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - view[0]) / view[2], (view[1] - (e.clientY - r.top)) / view[2]]; }; canvas.addEventListener('pointerdown', (e) => { if (kind !== 'own') return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); stroke = [where(e)]; redraw(); }); canvas.addEventListener('pointermove', (e) => { if (stroke) { stroke.push(where(e)); redraw(); } }); for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { if (!stroke) return; if (stroke.length > 8) { own = stroke; delete paths.own; t = 0; } stroke = null; prepare(); redraw(); });
  choices($('.seg', fig), kind, (v) => { kind = v; canvas.style.touchAction = v === 'own' ? 'none' : ''; canvas.style.cursor = v === 'own' ? 'crosshair' : ''; t = 0; prepare(); redraw(); }); slider($('.slider', fig), (v) => { K = v; prepare(); if (ready) redraw(); }); ready = true; redraw();
}
