// The length of the gradient with respect to the state of k steps ago, in a plain recurrent network with random weights and along the memory of an LSTM.

import { $, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const N = 32, BACK = 100;
/** Runs a network h = tanh(W h + u) with random inputs, and sends an error of the length 1 back from the last step: its length after every step back. */
export function fading(gain, seed = 1, steps = 140) {
  const g = normal(randomFrom(`fading ${seed}`)), W = Array.from({ length: N }, () => Float64Array.from({ length: N }, () => (gain * g()) / Math.sqrt(N))); let h = new Float64Array(N); const D = [];
  for (let t = 0; t < steps; t++) { h = Float64Array.from(W, (row) => { let s = 0.4 * g(); for (let j = 0; j < N; j++) s += row[j] * h[j]; return Math.tanh(s); }); D.push(h.map((v) => 1 - v * v)); }
  let e = Float64Array.from({ length: N }, g); const m = Math.hypot(...e); e = e.map((v) => v / m); const out = [1]; for (let k = 0; k < BACK; k++) { const d = D[steps - 1 - k], y = new Float64Array(N); for (let i = 0; i < N; i++) { const a = e[i] * d[i]; for (let j = 0; j < N; j++) y[j] += a * W[i][j]; } e = y; out.push(Math.hypot(...e)); } return out;
}
export const open = (b) => 1 / (1 + Math.exp(-b));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let gain = 1, b = 2, seed = 1, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = fading(gain, seed), f = open(b), P = plane([44, 22, w - 56, h - 62], [0, BACK, -12, 6]), L = (v) => Math.log10(Math.max(v, 1e-30)); axes(c, P, { xs: [1e-9, 25, 50, 75, 100], ys: [-12, -9, -6, -3, 1e-9, 3, 6], fx: (v) => String(Math.round(v)), fy: (v) => { const e = Math.round(v); return e === 0 ? '1' : e === 3 ? '1,000' : e === 6 ? '10⁶' : `10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; } }); say(c, 'Length of the gradient', 4, 9, { size: 11 }); say(c, 'Steps back', w - 12, h - 8, { align: 'right', size: 11 });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(P.x(0), P.y(0)); c.lineTo(P.x(BACK), P.y(0)); c.stroke(); c.setLineDash([]); inside(c, P, () => { c.lineWidth = 2.75; c.strokeStyle = color('two'); c.beginPath(); R.forEach((v, k) => c.lineTo(P.x(k), P.y(L(v)))); c.stroke(); c.strokeStyle = color('one'); c.beginPath(); for (let k = 0; k <= BACK; k++) c.lineTo(P.x(k), P.y(k * Math.log10(f))); c.stroke(); });
    const show = (v) => (v >= 0.001 && v < 1000 ? num(v, v < 0.095 ? 4 : 2) : `10<sup>${num(Math.round(L(v)), 0)}</sup>`); out.innerHTML = `After 50 steps back, the gradient of the plain network has the length <b>${show(R[50])}</b>, and after 100 steps ${show(R[100])}. ${R[100] < 1e-4 ? 'The past has faded.' : R[100] > 100 ? 'It explodes.' : 'This is one of the rare lucky cases.'} The gate of the LSTM is open by ${(100 * f).toFixed(1)}%, so after 50 steps <b>${show(f ** 50)}</b> is left.`;
  }, (w) => (w >= 560 ? 300 : 260));
  slider(S[0], (v) => { gain = v / 100; if (ready) redraw(); }, (v) => num(v / 100)); slider(S[1], (v) => { b = v / 10; if (ready) redraw(); }, (v) => num(v / 10, 1)); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
