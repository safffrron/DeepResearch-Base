// Nearest neighbours on the meadow, and their errors for every number of neighbours.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { grain } from '../grain.js';
import { BEST, M, PLACES, chance, contour, flowers, paint, pick, riskOf, smooth } from '../meadow.js';

export const N = 160, KS = Array.from({ length: 21 }, (_, i) => 2 * i + 1);
/** For every place, the share of amber among the 1, 3, 5, ... nearest flowers. */
export function shares(X, y, places) { const top = KS[KS.length - 1], out = KS.map(() => new Float32Array(places.length)); places.forEach(([a, b], q) => { const d = X.map((x, i) => [(x[0] - a) ** 2 + (x[1] - b) ** 2, i]).sort((u, v) => u[0] - v[0]); let s = 0; for (let k = 0, m = 0; k < top; k++) { s += y[d[k][1]]; if (k + 1 === KS[m]) out[m++][q] = s / (k + 1); } }); return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let v = 4, data = null, S = null, E = null, dots = null, ready = false; const fresh = () => { data = pick(N, Math.random); S = shares(data.X, data.y, PLACES); const own = shares(data.X, data.y, data.X); E = KS.map((_, m) => ({ train: data.y.filter((c, i) => own[m][i] > 0.5 !== (c === 1)).length / N, real: riskOf(S[m]) })); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const wide = w >= 560, size = wide ? h - 8 : Math.min(w, 300), box = [wide ? 2 : (w - size) / 2, 4, size, size]; paint(c, dots, box, (p) => { const i = Math.min(M - 1, Math.floor(p[0] * M)), j = Math.min(M - 1, Math.floor(p[1] * M)); return S[v][j * M + i]; }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; contour(c, box, chance, 0.5); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; contour(c, box, smooth(S[v]), 0.5, 80); flowers(c, box, data, { size: () => (wide ? 4.5 : 3.8) });
    const Q = plane(wide ? [size + 56, 30, w - size - 70, h - 30 - 40] : [36, size + 48, w - 48, h - size - 48 - 34], [1, 41, 0, 0.42]); say(c, 'Share of errors', Q.box[0], Q.box[1] - 16, { size: 11 }); axes(c, Q, { xs: [1, 11, 21, 31, 41], ys: [0, 0.1, 0.2, 0.3, 0.4], fy: (t) => `${num(100 * t, 0)}%` }); say(c, 'Neighbours', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 27, { align: 'right', size: 11 }); c.strokeStyle = color('ink-2'); c.setLineDash([5, 4]); c.lineWidth = 1.25; line(c, Q.at(1, BEST), Q.at(41, BEST)); c.setLineDash([]);
    inside(c, { box: [Q.box[0] - 6, Q.box[1], Q.box[2] + 12, Q.box[3] + 6] }, () => { for (const [k, ink] of [['train', 'one'], ['real', 'four']]) { c.strokeStyle = c.fillStyle = color(ink); c.lineWidth = 2.25; c.beginPath(); E.forEach((e, i) => c.lineTo(...Q.at(KS[i], e[k]))); c.stroke(); c.beginPath(); c.arc(...Q.at(KS[v], E[v][k]), 5.5, 0, 7); c.fill(); } });
    out.innerHTML = `${KS[v]} ${v ? 'neighbours' : 'neighbour'}: errors on the found flowers <b>${num(100 * E[v].train, 0)}%</b>, on all others <b>${num(100 * E[v].real, 1)}%</b>. Nobody can be better than ${num(100 * BEST, 1)}%.`;
  }, (w) => (w >= 560 ? 330 : Math.min(w, 300) + 230));
  slider($('.slider', fig), (s) => { v = s; if (ready) redraw(); }, (s) => String(2 * s + 1)); $('.fig-controls > .button', fig).addEventListener('click', fresh); grain().then((d) => { dots = d; redraw(); }); ready = true; fresh();
}
