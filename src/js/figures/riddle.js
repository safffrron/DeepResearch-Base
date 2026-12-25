// A network learns 300 digits by heart, with true labels or with random ones, and reads new digits.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { LABELS, drawPicture, pictures } from '../handwriting.js';
import { randomFrom } from '../maze.js';
import { accuracy, lessons, network, slowly } from '../net.js';

export const N = 300;
/** The labels of the first 300 digits, a share of them replaced by random ones, and which of them. */
export function labels(share) { const r = randomFrom('riddle labels'); const Y = Array.from(LABELS).slice(0, N), swapped = Y.map(() => r() < share), random = Y.map(() => Math.floor(10 * r())); return { Y: Y.map((y, i) => (swapped[i] ? random[i] : y)), swapped }; }
/** Trains round by round until the training digits are known by heart; yields the two accuracies. */
export function* learn(share, most = 160) { const X = pictures().map((p) => Float64Array.from(p, (v) => v / 15)), old = X.slice(0, N), fresh = X.slice(N), T = Array.from(LABELS).slice(N), { Y } = labels(share), r = randomFrom(`riddle net ${share}`), net = network([64, 100, 10], 'relu', r), it = lessons(net, old, Y, { rounds: most, batch: 32, rate: 0.1, momentum: 0.9, random: r }); let a = accuracy(net, old, Y); yield [a, accuracy(net, fresh, T)]; for (let k = 0; k < most && a < 1; k++) { it.next(); a = accuracy(net, old, Y); yield [a, accuracy(net, fresh, T)]; } }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), go = $$('.button', fig)[0], runs = {}; let share = 0, stop = null, busy = false, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, X = pictures(), L = labels(share), cols = wide ? 4 : 8, s = wide ? 46 : (w - 8) / 8, x0 = 2, count = wide ? 16 : 16; say(c, 'Some digits and what the network is told', x0, 8, { size: 11 }); for (let i = 0; i < count; i++) { const x = x0 + (i % cols) * s, y = 20 + Math.floor(i / cols) * (s + 18); c.fillStyle = color('panel-2'); c.fillRect(x, y, s - 6, s - 6); drawPicture(c, X[i], x, y, s - 6, color('ink-strong')); const odd = L.Y[i] !== LABELS[i]; say(c, String(L.Y[i]), x + (s - 6) / 2, y + s + 3, { align: 'center', size: 13, weight: 600, ink: odd ? 'four' : 'ink-2' }); }
    const top = wide ? 20 : 20 + 2 * (s + 18) + 28, left = wide ? 4 * 46 + 66 : 40, R = runs[share] ?? [], longest = Math.max(20, ...Object.values(runs).map((r) => r.length - 1)), P = plane([left, top, w - left - 14, h - top - 40], [0, longest, 0, 1]); const step = longest > 100 ? 40 : longest > 50 ? 20 : 5, xs = []; for (let v = 0; v <= longest; v += step) xs.push(v); axes(c, P, { xs, ys: [0, 0.25, 0.5, 0.75, 1], fy: (v) => `${100 * v}%` }); say(c, 'Right answers', left - 34, top - 12, { size: 11 }); say(c, 'Rounds', w - 14, h - 6, { align: 'right', size: 11 });
    inside(c, { ...P, box: [P.box[0], P.box[1] - 3, P.box[2] + 4, P.box[3] + 6] }, () => { for (const [q, r] of Object.entries(runs)) for (const [k, ink] of [[0, 'ink-3'], [1, 'one']]) { c.globalAlpha = Number(q) === share ? 1 : 0.25; c.strokeStyle = color(ink); c.lineWidth = Number(q) === share ? 3 : 1.75; c.lineJoin = 'round'; c.beginPath(); r.forEach((v, i) => c.lineTo(P.x(i), P.y(v[k]))); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [P.x(0), P.y(0.1)], [P.x(longest), P.y(0.1)]); c.setLineDash([]); }); say(c, 'guessing', P.box[0] + P.box[2] - 4, P.y(0) - 7, { align: 'right', size: 11 });
    const last = R[R.length - 1]; out.innerHTML = !last ? `The network has 7,510 weights. ${share ? `${Math.round(100 * share)}% of the 300 labels have been replaced by random ones.` : 'All 300 labels are true.'} Press Train.` : `After ${R.length - 1} round${R.length === 2 ? '' : 's'} it gets <b>${num(100 * last[0], 0)}%</b> of the training labels right, and <b>${num(100 * last[1], 0)}%</b> of 200 new digits.${last[0] === 1 ? ' It knows everything by heart.' : busy ? '' : ''}`;
  }, (w) => (w >= 560 ? 300 : 20 + 2 * ((w - 8) / 8 + 18) + 28 + 230));
  const halt = () => { stop?.(); stop = null; busy = false; }, start = () => { halt(); const q = share, list = (runs[q] = []); busy = true; stop = slowly((function* () { for (const v of learn(q)) { list.push(v); yield v; } })(), () => { busy = false; redraw(); }, () => redraw()); }; go.addEventListener('click', start);
  slider($('.slider', fig), (v) => { halt(); if (ready && runs[share] && (runs[share][runs[share].length - 1]?.[0] ?? 0) < 1) delete runs[share]; share = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; redraw();
}
