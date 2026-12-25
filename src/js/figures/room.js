// How far examples are from a border, and the bound that counts those with less room than gamma.

import { $, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { below, boxes, normal } from '../chance.js';
import { randomFrom } from '../maze.js';
import { capacity, luck } from '../theory.js';

const MU = 2.4, SD = 0.75, SMALL = 1; // the distance of the classes from 0, their spread in two directions, and all the noise in the other ones together
export const sizes = (v) => Math.round(50 * 60 ** (v / 100)), dims = (v) => (v === 0 ? 0 : Math.round(500 ** (v / 100)));
/** n examples of two classes in 2 + D dimensions, times their answers. The border is learned as the difference of the two means. */
export function clouds(n, D, random) {
  const g = () => normal(random), X = Array.from({ length: n }, () => { const x = new Float64Array(2 + D); x[0] = MU + SD * g(); x[1] = SD * g(); for (let j = 0; j < D; j++) x[2 + j] = Math.sqrt(SMALL / D) * g(); return x; }), w = new Float64Array(2 + D); for (const x of X) for (let j = 0; j < w.length; j++) w[j] += x[j] / n; const l = Math.hypot(...w); for (let j = 0; j < w.length; j++) w[j] /= l;
  const margins = X.map((x) => { let s = 0; for (let j = 0; j < w.length; j++) s += x[j] * w[j]; return s; }), R = Math.max(...X.map((x) => Math.hypot(...x))), rest = 1 - w[0] ** 2 - w[1] ** 2; return { margins, R, risk: below((-MU * w[0]) / Math.sqrt(SD * SD * (1 - rest) + (D ? (SMALL / D) * rest : 0))) };
}
export const parts = ({ margins, R }, gamma) => { const n = margins.length; return { near: margins.filter((m) => m < gamma).length / n, price: (2 * R) / (gamma * Math.sqrt(n)), luck: luck(n) }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sd, sn] = fig.querySelectorAll('.slider'); let n = 400, D = 0, gamma = 1.4, G = null, P = null, ready = false; const make = () => { G = clouds(n, D, randomFrom(`room ${n} ${D}`)); }, ring = { name: 'Margin', at: () => (P ? [P.x(gamma), P.box[1] + 10] : [-999, -999]), move(px) { gamma = clamp(P.u(px), 0.1, 4.2); redraw(); } }; let redraw = () => {}; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 14, W = w - 28, H = 150; P = plane([X, 22, W, H], [-1.2, 5, 0, 1]); const bins = 62, B = boxes(G.margins, -1.2, 5, bins), most = Math.max(...B); say(c, 'Examples, by their distance from the border', X, 8, { size: 11 }); B.forEach((b, i) => { const a = -1.2 + (6.2 * i) / bins; if (!b) return; c.fillStyle = color(a + 0.05 < gamma ? 'four' : 'one'); c.globalAlpha = 0.65; const t = (0.84 * H * b) / most; c.fillRect(P.x(a) + 0.5, 22 + H - t, W / bins - 1, t); }); c.globalAlpha = 1; axes(c, P, { xs: [-1, 0, 1, 2, 3, 4, 5] }); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [P.x(0), 26], [P.x(0), 22 + H]); say(c, 'border', P.x(0) - 6, 34, { align: 'right', size: 11, ink: 'ink-2' });
    c.setLineDash([5, 4]); c.lineWidth = 2; line(c, [P.x(gamma), 32], [P.x(gamma), 22 + H]); c.setLineDash([]); c.beginPath(); c.arc(...ring.at(), ring.focused ? 10 : 8, 0, 7); c.fillStyle = color('panel'); c.fill(); c.lineWidth = 2.5; c.stroke(); say(c, `γ = ${num(gamma, 1)}`, P.x(gamma) + 14, 32, { size: 13, ink: 'ink-strong' });
    const q = parts(G, gamma), y = 22 + H + 62, full = Math.max(1, q.near + q.price + q.luck), sx = (v) => X + v * W; say(c, 'The bound', X, y - 14, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 24); let at = 0; for (const [v, ink] of [[q.near, 'four'], [q.price, 'two'], [q.luck, 'ink-3']]) { const b = Math.min(1, at + v); if (b > at) { c.fillStyle = color(ink); c.globalAlpha = 0.8; c.fillRect(sx(at), y, sx(b) - sx(at), 24); c.globalAlpha = 1; } at = b; } for (const v of [0, 0.25, 0.5, 0.75, 1]) say(c, `${100 * v}%`, clamp(sx(v), 14, w - 18), y + 36, { align: 'center', size: 11 }); void full;
    const wrong = G.margins.filter((m) => m <= 0).length / n, vc = Math.min(1, wrong + capacity(D + 2, n) + luck(n)), sum = q.near + q.price + q.luck; c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.setLineDash([4, 3]); line(c, [sx(vc) - 1, y - 7], [sx(vc) - 1, y + 28]); c.setLineDash([]); say(c, 'by counting', sx(vc) - 6, y - 12, { align: 'right', size: 11, ink: 'ink-2' });
    out.innerHTML = `${num(100 * q.near, 1)}% of the examples are closer than γ, the margin costs ${num(100 * q.price, 1)} points and bad luck ${num(100 * q.luck, 1)}. So the error is at most <b>${sum >= 1 ? '100%' : `${num(100 * sum, 0)}%`}</b>. Counting ${(D + 2).toLocaleString('en-US')} dimensions gives ${vc >= 1 ? '100%' : `${num(100 * vc, 0)}%`}. In truth it is <b>${num(100 * G.risk, 2)}%</b>.`;
  }, () => 300);
  handles(canvas, [ring]); slider(sd, (v) => { D = dims(v); if (ready) { make(); redraw(); } }, (v) => dims(v).toLocaleString('en-US')); slider(sn, (v) => { n = sizes(v); if (ready) { make(); redraw(); } }, (v) => sizes(v).toLocaleString('en-US')); make(); ready = true; redraw();
}
