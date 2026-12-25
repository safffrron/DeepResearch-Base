// A digit that is turned or mirrored, what a trained network reads, and how sure it is of the right answer at every angle.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, inside, plane } from '../plane.js';
import { CONV, DIGITS, digit } from '../sight-digits.js';
import { readConv, unpack } from '../vision.js';

/** The digit k on a canvas of 16 x 16 pixels, turned by an angle in degrees and perhaps mirrored first. */
export function turnedDigit(k, angle, mirror = false) {
  const d = digit(k), x = new Float32Array(256), a = (angle * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a), at = (i, j) => (i < 0 || i > 7 || j < 0 || j > 7 ? 0 : d[8 * j + (mirror ? 7 - i : i)]);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const u = i - 7.5, v = j - 7.5, p = cs * u + sn * v + 3.5, q = -sn * u + cs * v + 3.5, i0 = Math.floor(p + 1e-9), j0 = Math.floor(q + 1e-9), f = p - i0, g = q - j0; x[16 * j + i] = (1 - f) * (1 - g) * at(i0, j0) + f * (1 - g) * at(i0 + 1, j0) + (1 - f) * g * at(i0, j0 + 1) + f * g * at(i0 + 1, j0 + 1); } return x;
}
export const STEPS = 73, angleOf = (i) => -180 + 5 * i;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), C = unpack(CONV), S = $('.slider', fig); let k = 6, angle = 0, mirror = false, curve = [], round = 0, ready = false, redraw = () => {};
  const survey = () => { const mine = ++round; curve = []; const go = () => { if (mine !== round) return; for (let q = 0; q < 8 && curve.length < STEPS; q++) curve.push(readConv(C, turnedDigit(k, angleOf(curve.length), mirror))); redraw(); if (curve.length < STEPS) setTimeout(go, 0); }; go(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 216 : 176, X = wide ? 4 : (w - Z) / 2, truth = +DIGITS.labels[k], x = turnedDigit(k, angle, mirror), p = readConv(C, x), b = p.indexOf(Math.max(...p)); say(c, 'The digit', wide ? X : 8, 10, { size: 11 }); c.fillStyle = color('panel-2'); c.globalAlpha = 0.5; c.fillRect(X, 22, Z, Z); const s = Z / 16; for (let i = 0; i < 256; i++) if (x[i] > 0.01) { c.fillStyle = color('ink-strong'); c.globalAlpha = Math.min(1, x[i]); c.fillRect(X + (i % 16) * s, 22 + Math.floor(i / 16) * s, s + 0.2, s + 0.2); } c.globalAlpha = 1;
    const P = plane(wide ? [Z + 62, 34, w - Z - 76, 170] : [36, Z + 66, w - 50, 130], [-180, 180, 0, 1]); axes(c, P, { xs: [-180, -90, 0, 90, 180], ys: [0, 0.5, 1], fx: (v) => `${num(v, 0)}°`, fy: (v) => `${100 * v}%` }); say(c, `Probability of the ${truth}`, P.box[0] - 30, P.box[1] - 16, { size: 11 });
    inside(c, { ...P, box: [P.box[0], P.box[1] - 3, P.box[2], P.box[3] + 6] }, () => { c.lineWidth = 2.5; c.strokeStyle = color('one'); c.beginPath(); curve.forEach((q, i) => c.lineTo(P.x(angleOf(i)), P.y(q[truth]))); c.stroke(); }); const y0 = P.box[1] + P.box[3] + 30; let from = 0; const read = curve.map((q) => q.indexOf(Math.max(...q))), xs = (i) => Math.min(P.box[0] + P.box[2], Math.max(P.box[0], P.x(angleOf(i) - 2.5))); say(c, 'The bar shows what the network reads', P.box[0], y0 + 42, { size: 11 }); for (let i = 1; i <= read.length; i++) if (i === read.length || read[i] !== read[from]) { const a = xs(from), z = i === STEPS ? P.box[0] + P.box[2] : xs(i); c.fillStyle = color(read[from] === truth ? 'one' : 'four'); c.globalAlpha = read[from] === truth ? 0.9 : 0.55; c.fillRect(a, y0, z - a - 1, 12); c.globalAlpha = 1; if (z - a > 11) say(c, String(read[from]), (a + z) / 2, y0 + 22, { align: 'center', size: 12, ink: 'ink-2' }); from = i; }
    dot(c, P.at(angle, p[truth]), color('ink-strong'), { r: 5.5 }); out.innerHTML = `${mirror ? 'Mirrored, and turned' : 'Turned'} by ${num(angle, 0)}°, this ${truth} is read as a <b>${b}</b>, with ${(100 * p[b]).toFixed(0)}% probability. ${b === truth ? '' : 'If one trained with such pictures and the old label, the network would have to call two different digits by the same name.'}`;
  }, (w) => (w >= 560 ? 288 : 456));
  slider(S, (v) => { angle = v; if (ready) redraw(); }, (v) => `${num(v, 0)}°`); const [flip, next] = $$('.fig-controls > .button', fig); flip.addEventListener('click', () => { mirror = !mirror; survey(); redraw(); }); next.addEventListener('click', () => { k = (k + 3) % 40; survey(); redraw(); }); ready = true; survey(); redraw();
}
