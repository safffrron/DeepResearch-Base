// The inputs of a model are sorted into ten bins, at training and today. Has something changed, or is it only chance?

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { below, probit } from '../chance.js';

export const BINS = 10, TRAINED = 1e6;
/** The borders of ten bins that hold a tenth of the training data each. */
export const EDGES = Array.from({ length: BINS - 1 }, (_, i) => probit((i + 1) / BINS));
/** The shares of the bins if everything has moved by `shift`. */
export const shares = (shift) => Array.from({ length: BINS }, (_, i) => (i < BINS - 1 ? below(EDGES[i] - shift) : 1) - (i ? below(EDGES[i - 1] - shift) : 0));
export function sample(n, shift, seed) { const R = randomFrom(`drift ${seed}`), out = Array(BINS).fill(0), C = shares(shift); for (let i = 1; i < BINS; i++) C[i] += C[i - 1]; for (let k = 0; k < n; k++) { const u = R(); let i = 0; while (i < BINS - 1 && C[i] < u) i++; out[i]++; } return out; }
/** The population stability index of two lists of shares. */
export const psi = (p, q) => p.reduce((s, x, i) => s + (x - q[i]) * Math.log(x / q[i]), 0);
/** What chance alone gives if nothing has changed: the mean, and the value that is exceeded once in twenty times. */
export const chance = (n, m = TRAINED) => (BINS - 1) * (1 / n + 1 / m), limit = (n, m = TRAINED) => 16.919 * (1 / n + 1 / m);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), again = $('.fig-controls > .button', fig), SIZES = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000]; let shift = 0, k = 0, seed = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const n = SIZES[k], N = sample(n, shift, seed), q = N.map((x) => (x + 0.5) / (n + BINS / 2)), p = Array(BINS).fill(0.1), v = psi(p, q), H = 118, top = Math.max(0.2, ...q) * 1.05, a = w / BINS; [['ink-3', 'training'], ['one', 'today']].reduce((X, [ink, t]) => { c.fillStyle = color(ink); c.globalAlpha = ink === 'one' ? 0.9 : 0.45; c.fillRect(X, 4, 12, 12); c.globalAlpha = 1; return X + 18 + say(c, t, X + 17, 10.5, { size: 12 }) + 14; }, 0);
    q.forEach((x, i) => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.45; c.fillRect(i * a + 2, 26 + H * (1 - 0.1 / top), a * 0.42, (H * 0.1) / top); c.fillStyle = color('one'); c.globalAlpha = 0.9; c.fillRect(i * a + 2 + a * 0.45, 26 + H * (1 - x / top), a * 0.42, (H * x) / top); c.globalAlpha = 1; });
    const y = 26 + H + 56, X = (u) => 8 + ((Math.log10(Math.max(1e-5, u)) + 5) / 5.2) * (w - 16), e = limit(n); c.fillStyle = color('panel-2'); c.fillRect(X(1e-5), y - 9, X(1.55) - X(1e-5), 18); c.fillStyle = color('three'); c.globalAlpha = 0.45; c.fillRect(X(1e-5), y - 9, X(e) - X(1e-5), 18); c.globalAlpha = 1; say(c, 'what chance alone gives', Math.max(X(1e-5), Math.min(X(e) - 150, w - 260)), y - 19, { size: 12, ink: 'ink-2' });
    for (const [u, t] of [[1e-5, '0.00001'], [1e-3, '0.001'], [0.1, '0.1'], [1, '1']]) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X(u), y + 9], [X(u), y + 14]); say(c, t, X(u), y + 24, { align: u === 1e-5 ? 'left' : 'center', size: 11 }); } c.fillStyle = color(v > e ? 'four' : 'one'); c.beginPath(); c.arc(X(v), y, 8, 0, 7); c.fill(); say(c, 'PSI', X(v), y + 38, { align: 'center', size: 12.5, weight: 600, ink: 'ink-strong' });
    const f = (u) => (u >= 0.01 ? u.toFixed(2) : u >= 0.001 ? u.toFixed(3) : u.toFixed(5)); out.innerHTML = `The index is <b>${f(v)}</b>. With ${n.toLocaleString('en-US')} examples, chance alone gives ${f(chance(n))} on average, and more than ${f(e)} only once in twenty times. ${v > e ? `So <b>something has changed</b>${v < 0.1 ? ', although the rule of thumb (0.1) sees nothing' : ''}.` : `So this <b>proves nothing</b>${shift > 0 ? ', although there is a change' : v > 0.1 ? ', although the rule of thumb (0.1) would ring' : ''}.`}`;
  }, () => 26 + 118 + 56 + 48);
  slider(S[0], (v) => { shift = v / 20; if (ready) redraw(); }, (v) => (v / 20).toFixed(2)); slider(S[1], (v) => { k = v; if (ready) redraw(); }, (v) => SIZES[v].toLocaleString('en-US')); again.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
