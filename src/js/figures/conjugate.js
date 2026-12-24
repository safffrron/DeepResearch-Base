// Two ways down a narrow valley: steepest descent, and conjugate gradients.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, slider } from '../kit.js';

const TURN = 0.42; // the valley lies a little across
/** The matrix with the eigenvalues 1 and kappa, turned by the angle. */
export const valley = (kappa, t = TURN) => { const s = Math.sin(t), k = Math.cos(t); return [[k * k + kappa * s * s, (1 - kappa) * s * k], [(1 - kappa) * s * k, s * s + kappa * k * k]]; };
const mul = (A, [x, y]) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y], dot = (a, b) => a[0] * b[0] + a[1] * b[1], step = (x, a, p) => [x[0] + a * p[0], x[1] + a * p[1]];
/** The points of both methods from x down to the bottom at 0, until the height has fallen by a factor of a million. */
export function descent(A, x, most = 400) { const out = [x], end = 1e-6 * dot(x, mul(A, x)); while (out.length <= most && dot(x, mul(A, x)) > end) { const r = mul(A, x).map((v) => -v), a = dot(r, r) / dot(r, mul(A, r)); x = step(x, a, r); out.push(x); } return out; }
export function conjugate(A, x) { const out = [x], end = 1e-12 * dot(x, mul(A, x)); let r = mul(A, x).map((v) => -v), p = r; while (out.length < 4 && dot(x, mul(A, x)) > end) { const q = mul(A, p), rr = dot(r, r), a = rr / dot(p, q); x = step(x, a, p); r = step(r, -a, q); p = step(r, dot(r, r) / rr, p); out.push(x); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'descent', kappa = 16, x = [2.6, 0.95], s = 90, mid = [0, 0], ready = false;
  const point = { name: 'The start', at: () => [mid[0] + s * x[0], mid[1] - s * x[1]], move(px, py) { x = [clamp((px - mid[0]) / s, -mid[0] / s + 0.1, mid[0] / s - 0.1), clamp((mid[1] - py) / s, -mid[1] / s + 0.1, mid[1] / s - 0.1)]; if (Math.hypot(...x) < 0.3) x = [0.3, 0]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    s = w >= 560 ? 95 : 48; mid = [w / 2, h / 2]; x = [clamp(x[0], -mid[0] / s + 0.1, mid[0] / s - 0.1), clamp(x[1], -mid[1] / s + 0.1, mid[1] / s - 0.1)]; const A = valley(kappa), at = ([a, b]) => [mid[0] + s * a, mid[1] - s * b], top = dot(x, mul(A, x)), ell = (level) => { const a = Math.sqrt(level), b = Math.sqrt(level / kappa), k = Math.cos(TURN), q = Math.sin(TURN); c.beginPath(); for (let i = 0; i <= 96; i++) { const t = (i * Math.PI) / 48, u = a * Math.cos(t), v = b * Math.sin(t); c.lineTo(...at([k * u - q * v, q * u + k * v])); } c.stroke(); };
    c.strokeStyle = color('one'); c.lineWidth = 1; for (let i = 9; i >= 1; i--) { c.globalAlpha = 0.14 + 0.05 * (9 - i); ell((top * i * i) / 25); } c.globalAlpha = 1; const path = kind === 'cg' ? conjugate(A, x) : descent(A, x), ink = color(kind === 'cg' ? 'three' : 'four'); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); path.forEach((p) => c.lineTo(...at(p))); c.stroke(); path.slice(1, 40).forEach((p) => { c.beginPath(); c.arc(...at(p), 3, 0, 7); c.fill(); });
    c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...mid, 3.5, 0, 7); c.fill(); grip(c, at(x), color('ink-strong'), point.focused); const n = path.length - 1; c.lineWidth = 1; line(c, mid, mid); out.innerHTML = kind === 'cg' ? `Conjugate gradients are at the bottom after <b>${n}</b> ${n === 1 ? 'step' : 'steps'}. Steepest descent needs ${descent(A, x).length - 1} steps to reduce the error by a factor of 1,000.` : `Steepest descent needs <b>${n}</b> ${n === 1 ? 'step' : 'steps'} to reduce the error by a factor of 1,000. For the condition number ${num(kappa, 0)}, it’s at most ${Math.ceil(Math.log(1000) / Math.log((kappa + 1) / Math.max(1e-9, kappa - 1)))}.`;
  }, (w) => (w >= 560 ? 320 : 250));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { kappa = 10 ** (v / 20); if (ready) redraw(); }, (v) => num(10 ** (v / 20), v < 20 ? 1 : 0)); ready = true; redraw();
}
