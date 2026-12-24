// Mixup and CutMix: two digits, their mixture, and what two networks say on the way from one to the other.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';
import { drawPicture, LABELS, pictures } from '../handwriting.js';
import { accuracy, lessons, network, predict, slowly } from '../net.js';

const HALF = 300; let known = null;
const ROUNDS = [60, 130];
/** The digits with values from 0 to 1, and two networks that have learned from the first 300 of them, one with mixup. */
export function* pupils() { if (!known) { const X = pictures().map((x) => x.map((v) => v / 15)), Y = [...LABELS], nets = []; for (const mix of [false, true]) { const r = randomFrom(`pupil ${mix}`), net = network([64, 48, 10], 'relu', r); yield* lessons(net, X.slice(0, HALF), Y.slice(0, HALF), { rounds: ROUNDS[+mix], rate: 0.05, random: r, mix }); nets.push(net); } known = { X, Y, plain: nets[0], mixed: nets[1], right: nets.map((n) => accuracy(n, X.slice(HALF), Y.slice(HALF))) }; } return known; }
export const learned = () => { for (const _ of pupils()); return known; };
/** The cut-out square for the share s of the first picture: how many of the 8 pixels along each side come from the second one, and from where. */
export const square = (s) => { const n = Math.round(8 * Math.sqrt(1 - s)), a = Math.min(8 - n, 3 - Math.floor(n / 2) + 1); return [Math.max(0, a), n]; };
/** The mixture of a and b with the share s of a, and the share that the label gets. */
export function mix(a, b, s, how) { if (how === 'mixup') return [a.map((v, i) => s * v + (1 - s) * b[i]), s]; const [o, n] = square(s); return [a.map((v, i) => { const x = i % 8, y = Math.floor(i / 8); return x >= o && x < o + n && y >= o && y < o + n ? b[i] : v; }), 1 - (n * n) / 64]; }
/** The probability for the label of a along the way from b (0) to a (1). */
export const along = (net, a, b, k, how) => Array.from({ length: 41 }, (_, i) => predict(net, mix(a, b, i / 40, how)[0])[k]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'mixup', s = 0.65, i = LABELS.indexOf(3, HALF), j = LABELS.indexOf(5, HALF), K = null, ways = null, ready = false; const other = () => { do { i = HALF + Math.floor(200 * Math.random()); j = HALF + Math.floor(200 * Math.random()); } while (LABELS[i] === LABELS[j]); count(); }, count = () => { if (!K) return; ways = [K.plain, K.mixed].map((n) => along(n, K.X[i], K.X[j], K.Y[i], how)); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!ways) return; const wide = w >= 560, gap = wide ? 26 : 20, S = wide ? 104 : (w - 2 * gap) / 3, [m, share] = mix(K.X[i], K.X[j], s, how), put = (x, px, text) => { c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(px, 18, S, S); c.globalAlpha = 1; drawPicture(c, x, px, 18, S, color('ink-strong'), { high: 1 }); say(c, text, px, 8, { size: 11, ink: 'ink-2' }); }; put(K.X[i], 0, `A ${K.Y[i]}`); put(m, S + gap, 'The mixture'); put(K.X[j], 2 * (S + gap), `A ${K.Y[j]}`); if (how === 'cutmix') { const [o, n] = square(s); if (n) { c.strokeStyle = color('two'); c.lineWidth = 2; c.strokeRect(S + gap + (o * S) / 8, 18 + (o * S) / 8, (n * S) / 8, (n * S) / 8); } }
    const y = 18 + S + 12, L = 3 * S + 2 * gap; c.fillStyle = color('one'); c.fillRect(0, y, L * share, 10); c.fillStyle = color('two'); c.fillRect(L * share, y, L * (1 - share), 10); say(c, `${num(100 * share, 0)}% ${K.Y[i]}`, 0, y + 22, { size: 11, ink: 'ink-2' }); say(c, `${num(100 - 100 * share, 0)}% ${K.Y[j]}`, L, y + 22, { align: 'right', size: 11, ink: 'ink-2' });
    const box = wide ? [L + 60, 22, w - L - 74, h - 62] : [36, y + 60, w - 50, h - y - 98], P = plane(box, [0, 1, 0, 1.02]); say(c, `Probability of ${K.Y[i]}`, box[0] - 26, box[1] - 13, { size: 11 }); axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fy: (v) => `${100 * v}%` }); say(c, 'Share λ', box[0] + box[2], box[1] + box[3] + 27, { align: 'right', size: 11 }); ways.forEach((l, k) => { c.strokeStyle = color(k ? 'one' : 'four'); c.lineWidth = 2.5; c.beginPath(); l.forEach((v, q) => c.lineTo(...P.at(q / 40, v))); c.stroke(); }); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [P.x(s), box[1]], [P.x(s), box[1] + box[3]]); const now = [K.plain, K.mixed].map((n) => predict(n, m)[K.Y[i]]); now.forEach((v, k) => { c.fillStyle = color(k ? 'one' : 'four'); c.beginPath(); c.arc(...P.at(s, v), 5, 0, 7); c.fill(); });
    out.innerHTML = `The label is ${num(100 * share, 0)}% ${K.Y[i]} and ${num(100 - 100 * share, 0)}% ${K.Y[j]}. For the mixture, the network without mixup says “${K.Y[i]}” with <b>${num(100 * now[0], 0)}%</b>, and the one with mixup with <b>${num(100 * now[1], 0)}%</b>. On new digits they are right in ${num(100 * K.right[0], 1)}% and ${num(100 * K.right[1], 1)}% of the cases.`;
  }, (w) => (w >= 560 ? 250 : (w - 40) / 3 + 18 + 12 + 60 + 150 + 38));
  choices($('.seg', fig), how, (v) => { how = v; if (ready) count(); }); slider($('.slider', fig), (v) => { s = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); $('.fig-controls > .button', fig).addEventListener('click', other); ready = true; slowly(pupils(), () => { K = known; count(); }, (n) => { out.textContent = `Two networks are learning to read: ${Math.round((100 * n) / (ROUNDS[0] + ROUNDS[1]))}% done.`; });
}
