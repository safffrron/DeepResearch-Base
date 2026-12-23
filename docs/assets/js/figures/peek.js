// Test statistics over time. Whoever looks often enough, with the usual limit, always finds something.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

const STEPS = 400, MANY = 3000, SHOWN = 45, KS = [1, 2, 3, 4, 5, 6, 8, 10, 14, 20, 30, 45, 70, 100];
const POCOCK = [1.96, 2.178, 2.289, 2.361, 2.413, 2.453, 2.512, 2.555, 2.615, 2.672, 2.731, 2.784, 2.836, 2.875], OBRIEN = [1.96, 1.977, 2.004, 2.024, 2.04, 2.053, 2.072, 2.087, 2.107, 2.126, 2.145, 2.161, 2.176, 2.186], between = (T, K) => { const i = Math.min(KS.findIndex((k) => k >= K), KS.length - 1); if (KS[i] === K || i === 0) return T[i]; const s = Math.log(K / KS[i - 1]) / Math.log(KS[i] / KS[i - 1]); return T[i - 1] + s * (T[i] - T[i - 1]); };
/** The limit for |Z| at the share t of the data, if there are K looks. The always valid one is tightest at the planned end. */
export const LIMITS = { fixed: () => 1.96, pocock: (_t, K) => between(POCOCK, K), obrien: (t, K) => between(OBRIEN, K) / Math.sqrt(t), always: (t) => { const x = 8.21 * t; return Math.sqrt(((1 + x) / x) * 2 * Math.log(Math.sqrt(1 + x) / 0.05)); } };
/** Random walks of STEPS steps, one after the other, scaled so that they have variance 1 at the end. */
export function walks(count, random = Math.random) { const W = new Float32Array(count * (STEPS + 1)); for (let e = 0; e < count; e++) for (let k = 1, s = 0; k <= STEPS; k++) { s += normal(random) / Math.sqrt(STEPS); W[e * (STEPS + 1) + k] = s; } return W; }
/** At which look, from 1 to K, each experiment leaves the limits, or 0. */
export function stops(W, kind, K, effect) { const n = W.length / (STEPS + 1), out = new Uint8Array(n), at = Array.from({ length: K }, (_, i) => Math.max(1, Math.round((STEPS * (i + 1)) / K))), lim = at.map((k) => LIMITS[kind](k / STEPS, K) * Math.sqrt(k / STEPS)); for (let e = 0; e < n; e++) for (let i = 0; i < K; i++) if (Math.abs(W[e * (STEPS + 1) + at[i]] + (effect * at[i]) / STEPS) > lim[i]) { out[e] = i + 1; break; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [looks, size] = fig.querySelectorAll('.slider');
  let kind = 'fixed', K = 20, effect = 0, W = null; const fresh = () => { W = walks(MANY); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!W) return; const g = [26, 10, w - 38, h - 46], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), T = 5.4, X = (t) => g[0] + t * g[2], Y = (z) => g[1] + ((T - z) / (2 * T)) * g[3], S = stops(W, kind, K, effect), look = (i) => Math.max(1, Math.round((STEPS * i) / K)), Z = (e, k) => (W[e * (STEPS + 1) + k] + (effect * k) / STEPS) / Math.sqrt(k / STEPS);
    c.lineWidth = 1; for (const z of [-4, -2, 0, 2, 4]) { c.strokeStyle = z ? soft : grey; line(c, [g[0], Y(z)], [g[0] + g[2], Y(z)]); say(c, num(z, 0), g[0] - 7, Y(z), { align: 'right' }); } if (K <= 40) { c.strokeStyle = soft; for (let i = 1; i <= K; i++) line(c, [X(look(i) / STEPS), g[1]], [X(look(i) / STEPS), g[1] + g[3]]); } for (const t of [0.25, 0.5, 0.75, 1]) say(c, `${100 * t}%`, clamp(X(t), 0, w - 16), h - 22, { align: 'center' }); say(c, 'of the planned data', g[0] + g[2], h - 7, { align: 'right' });
    c.save(); c.beginPath(); c.rect(...g); c.clip(); c.lineJoin = 'round'; for (const crossed of [false, true]) for (let e = 0; e < SHOWN; e++) { if (!!S[e] !== crossed) continue; const end = S[e] ? look(S[e]) : STEPS; c.strokeStyle = crossed ? amber : blue; c.globalAlpha = crossed ? 0.9 : 0.3; c.lineWidth = crossed ? 1.5 : 1; c.beginPath(); for (let k = 3; k <= end; k++) c[k > 3 ? 'lineTo' : 'moveTo'](X(k / STEPS), Y(Z(e, k))); c.stroke(); if (crossed) { c.globalAlpha = 1; c.beginPath(); c.arc(X(end / STEPS), Y(clamp(Z(e, end), -T + 0.1, T - 0.1)), 4, 0, 7); c.fillStyle = amber; c.fill(); } } c.globalAlpha = 1;
    c.strokeStyle = ink; c.lineWidth = 2.25; for (const s of [1, -1]) { c.beginPath(); for (let i = 1; i <= 200; i++) { const t = i / 200, z = LIMITS[kind](t, K); c[i > 1 ? 'lineTo' : 'moveTo'](X(t), Y(s * Math.min(z, T + 3))); } c.stroke(); } c.restore();
    const hit = S.filter((v) => v).length / MANY, used = S.reduce((s, v) => s + (v ? v / K : 1), 0) / MANY; out.innerHTML = effect ? `The effect is found in <b>${Math.round(100 * hit)}%</b> of ${MANY.toLocaleString('en')} simulated tests. On average a test ends after ${Math.round(100 * used)}% of the data.` : `There is no effect. Still, <b>${num(100 * hit, 1)}%</b> of ${MANY.toLocaleString('en')} simulated tests have found one${kind === 'fixed' ? (K > 1 ? `, because somebody looked ${K} times` : '') : ''}.`;
  }, (w) => (w >= 560 ? 380 : 340));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(looks, (v) => { K = v; redraw(); }); slider(size, (v) => { effect = v / 10; redraw(); }, (v) => num(v / 10, 1)); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); fresh();
}
