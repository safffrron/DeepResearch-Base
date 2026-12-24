// A tune and a drum, two microphones, and the rotation that takes them apart.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { range } from '../structure.js';

export const RATE = 8000, LONG = 3.2; const N = Math.round(RATE * LONG), mean = (a) => { let s = 0; for (const v of a) s += v; return s / a.length; }, white = (a) => { const m = mean(a); let v = 0; for (const x of a) v += (x - m) ** 2 / a.length; const s = Math.sqrt(v); return a.map((x) => (x - m) / s); };
/** A little tune and a drum, both with the mean 0 and the variance 1. */
export const SOURCES = (() => {
  const tune = new Float64Array(N), drum = new Float64Array(N), r = randomFrom('drum'), notes = [0, 4, 7, 11, 9, 7, 4, 2]; notes.forEach((k, i) => { const f = 220 * 2 ** (k / 12), a = Math.round((i * N) / 8), b = Math.round(((i + 1) * N) / 8); for (let t = a; t < b; t++) { const u = (t - a) / RATE, e = Math.min(1, u * 60, (b - t) / RATE * 40) * Math.exp(-1.6 * u); tune[t] = e * (Math.sin(2 * Math.PI * f * u) + 0.35 * Math.sin(4 * Math.PI * f * u) + 0.12 * Math.sin(6 * Math.PI * f * u)); } });
  [0.1, 0.5, 0.7, 0.9, 1.3, 1.7, 2.1, 2.3, 2.5, 2.9].forEach((s, i) => { const a = Math.round(s * RATE); let low = 0; for (let t = a; t < Math.min(N, a + RATE * 0.25); t++) { const u = (t - a) / RATE; low += 0.35 * (2 * r() - 1 - low); drum[t] += Math.exp(-38 * u) * (1.2 * low + 0.9 * Math.sin(2 * Math.PI * (i % 3 ? 95 : 70) * u)); } }); return [white(tune), white(drum)];
})();
const MIX = [[0.85, 0.6], [0.5, 0.95]];
export const MICS = MIX.map(([a, b]) => SOURCES[0].map((v, i) => a * v + b * SOURCES[1][i]));
/** The whitened recordings z = C^{-1/2} x. */
export const WHITE = (() => { const [x, y] = MICS, m = (a, b) => { let s = 0; for (let i = 0; i < N; i++) s += a[i] * b[i]; return s / N; }, p = m(x, x), q = m(y, y), r = m(x, y), s = Math.sqrt(p * q - r * r), D = s * Math.sqrt(p + q + 2 * s); return [x.map((v, i) => ((q + s) * v - r * y[i]) / D), x.map((v, i) => (-r * v + (p + s) * y[i]) / D)]; })();
export const signals = (t) => { const c = Math.cos(t), s = Math.sin(t), [a, b] = WHITE; return [a.map((v, i) => c * v + s * b[i]), a.map((v, i) => -s * v + c * b[i])]; };
export const kurtosis = (y) => { let s = 0; for (const v of y) s += v ** 4; return s / y.length - 3; };
/** The share of the tune in a signal with the variance 1. The rest is drum. */
export const tuneIn = (y) => { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += (y[i] * SOURCES[0][i]) / N; b += (y[i] * SOURCES[1][i]) / N; } return (a * a) / (a * a + b * b); };
/** One step of FastICA from the direction with the angle t: the new angle, between 0 and pi. */
export function step(t) { const c = Math.cos(t), s = Math.sin(t), [a, b] = WHITE; let u = 0, v = 0; for (let i = 0; i < N; i++) { const y = (c * a[i] + s * b[i]) ** 3 / N; u += a[i] * y; v += b[i] * y; } return (Math.atan2(v - 3 * s, u - 3 * c) + 2 * Math.PI) % Math.PI; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), input = $('input', fig), B = fig.querySelectorAll('.fig-controls > .button'); let turn = 70, Y = null, shape = null, W = 0, ctx = null, sound = null, ready = false; const count = () => { Y = signals((turn * Math.PI) / 180); shape = null; };
  const outline = (y, w) => { const top = Math.max(...range(w).map((x) => { let m = 0; for (let i = Math.floor((x * N) / w); i < ((x + 1) * N) / w && i < N; i++) m = Math.max(m, Math.abs(y[i])); return m; })); return range(w).map((x) => { let a = 0, b = 0; for (let i = Math.floor((x * N) / w); i < ((x + 1) * N) / w && i < N; i++) { a = Math.min(a, y[i]); b = Math.max(b, y[i]); } return [a / top, b / top]; }); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!Y) return; const n = Math.round(w); if (!shape || W !== n) { W = n; shape = [...MICS, ...Y].map((y) => outline(y, n)); } const row = (h - 14) / 4; shape.forEach((l, k) => { const y = row * (k + 0.5) + (k > 1 ? 14 : 0) + 7, a = row * 0.5 - 9; c.fillStyle = k < 2 ? color('ink-3') : color(k === 2 ? 'one' : 'two'); l.forEach(([p, q], x) => c.fillRect(x, y - q * a, 1, Math.max(1, (q - p) * a))); say(c, ['First microphone', 'Second microphone', 'First signal', 'Second signal'][k], 0, y - row * 0.5 + 1, { size: 11, ink: 'ink-2' }); });
    if (sound) { const t = (ctx.currentTime - sound.start) / LONG; if (t >= 0 && t <= 1) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; const y = row * (sound.which + 2) + 14; line(c, [t * w, y + 4], [t * w, y + row]); } }
    const k = Y.map(kurtosis), s = tuneIn(Y[0]), clean = Math.max(s, 1 - s) > 0.985; out.innerHTML = `Turned by ${turn}°. The first signal is <b>${num(100 * s, 0)}% tune</b> and ${num(100 - 100 * s, 0)}% drum, the second one the other way round. Their kurtoses are ${num(k[0], 1)} and ${num(k[1], 1)}.${clean ? ' <b>The voices are apart.</b>' : ''}`;
  }, (w) => (w >= 560 ? 330 : 300));
  const stop = () => { if (sound) { try { sound.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.03); sound.node.stop(ctx.currentTime + 0.04); } catch { /* it has ended already */ } sound = null; } }, follow = () => { if (!sound) return; if (ctx.currentTime > sound.start + LONG) { sound = null; redraw(); return; } redraw(); requestAnimationFrame(follow); };
  const play = (which) => { const same = sound?.which === which; stop(); if (same) { redraw(); return; } ctx ??= new AudioContext(); ctx.resume?.(); const y = Y[which], top = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0), buffer = ctx.createBuffer(1, N, RATE), data = buffer.getChannelData(0); for (let i = 0; i < N; i++) data[i] = (y[i] / top) * Math.min(1, i / 160, (N - i) / 160); const node = ctx.createBufferSource(), gain = ctx.createGain(); node.buffer = buffer; gain.gain.setValueAtTime(0.3, ctx.currentTime); node.connect(gain).connect(ctx.destination); node.start(); sound = { node, gain, which, start: ctx.currentTime }; follow(); };
  const range180 = (t) => Math.round((t * 180) / Math.PI) % 180; B[0].addEventListener('click', () => { let t = (turn * Math.PI) / 180; for (let i = 0; i < 12; i++) t = step(t); input.value = range180(t); input.dispatchEvent(new Event('input')); }); B[1].addEventListener('click', () => play(0)); B[2].addEventListener('click', () => play(1)); slider($('.slider', fig), (v) => { turn = v; stop(); count(); if (ready) redraw(); }, (v) => `${v}°`); ready = true; redraw();
}
