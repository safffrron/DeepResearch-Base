// The shortest net that joins all points. Take the edges from short to long, and leave out those that would close a ring.

import { $, clamp, color, handles, line, onCanvas, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const COUNT = 13;
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export function pairs(P) { const out = []; for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) out.push([j, i, far(P[i], P[j])]); return out.sort((a, b) => a[2] - b[2]); }
/** The edges of the net in the order in which they are taken. */
export function net(P) { const group = P.map((_, i) => i), out = []; for (const e of pairs(P)) { const [a, b] = [group[e[0]], group[e[1]]]; if (a === b) continue; out.push(e); group.forEach((g, i) => { if (g === a) group[i] = b; }); } return out; }
/** On which side of the line through a and b each point lies. */
export const sides = (P, a, b) => P.map((p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0);
/** The shortest edge between the two sides, and how many there are. */
export function across(P, side) { const E = pairs(P).filter(([i, j]) => side[i] !== side[j]); return { least: E[0] ?? null, many: E.length }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), r = randomFrom('cheap net 4'); let P = Array.from({ length: COUNT }, () => [0.05 + 0.9 * r(), 0.08 + 0.84 * r()]), cut = [[0.36, 0], [0.55, 1]], k = 8, size = [600, 300], ready = false, redraw = () => {};
  const point = (name, get, set) => ({ name, at: () => [get()[0] * size[0], get()[1] * size[1]], move(x, y) { set([clamp(x / size[0], 0.02, 0.98), clamp(y / size[1], 0.03, 0.97)]); redraw(); } }), points = [...P.map((_, i) => point(`Point ${i + 1}`, () => P[i], (v) => { P[i] = v; })), point('One end of the cut', () => [cut[0][0], 0.035], (v) => { cut[0] = [v[0], 0]; }), point('The other end of the cut', () => [cut[1][0], 0.965], (v) => { cut[1] = [v[0], 1]; })];
  redraw = onCanvas(canvas, (c, w, h) => {
    size = [w, h]; const Q = P.map(([x, y]) => [x * w, y * h]), N = net(Q), A = [cut[0][0] * w, 0], B = [cut[1][0] * w, h], side = sides(Q, A, B), { least, many } = across(Q, side), taken = N.slice(0, k), group = Q.map((_, i) => i); for (const [i, j] of taken) { const [a, b] = [group[i], group[j]]; group.forEach((g, q) => { if (g === a) group[q] = b; }); }
    c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(...A); c.lineTo(...B); c.lineTo(0, h); c.fill(); c.globalAlpha = 0.25; c.strokeStyle = color('ink-3'); c.lineWidth = 1; for (const [i, j] of pairs(Q)) if (side[i] !== side[j]) line(c, Q[i], Q[j]); c.globalAlpha = 1; c.setLineDash([6, 5]); c.strokeStyle = color('ink-2'); c.lineWidth = 1.75; line(c, A, B); c.setLineDash([]);
    c.lineCap = 'round'; for (const [i, j] of taken) { c.strokeStyle = color('one'); c.lineWidth = 4; line(c, Q[i], Q[j]); } if (least) { c.strokeStyle = color('two'); c.lineWidth = 2.5; line(c, Q[least[0]], Q[least[1]]); }
    points.forEach((p, i) => { const [x, y] = p.at(), end = i >= COUNT; c.beginPath(); c.arc(x, y, p.focused ? 9 : end ? 7 : 6.5, 0, 7); c.fillStyle = color(end ? 'panel' : 'one'); c.fill(); c.strokeStyle = color(end ? 'ink-2' : 'panel'); c.lineWidth = 2; c.stroke(); });
    const parts = new Set(group).size, long = taken.reduce((s, e) => s + e[2], 0) / w, inside = least && N.some((e) => e[0] === least[0] && e[1] === least[1]), at = least ? N.findIndex((e) => e[0] === least[0] && e[1] === least[1]) + 1 : 0;
    out.innerHTML = `${k} edge${k === 1 ? '' : 's'} taken, ${parts} group${parts > 1 ? 's' : ''} left. ${least ? `The cut is crossed by ${many} possible edges. The shortest of them (thin line) ${inside ? `belongs to the net. It’s taken as number ${at}` : 'doesn’t belong to the net'}.` : 'All points lie on one side of the cut.'}${k === COUNT - 1 ? ` The whole net is ${long.toFixed(2)} times as long as the picture is wide.` : ''}`;
  }, (w) => (w >= 560 ? 320 : 290));
  handles(canvas, points); slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { P = P.map(() => [0.05 + 0.9 * r(), 0.08 + 0.84 * r()]); redraw(); }); ready = true; redraw();
}
