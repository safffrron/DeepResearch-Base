// Two senders share a road that carries 100 packets in a round. Each one only sees whether its own packets arrive. Do they end up with equal shares?

import { $, choices, color, handles, line, onCanvas, say } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

export const ROAD = 100;
/** One round. If the road is overfull, both notice it. */
export const RULES = { halve: [(x) => x + 1, (x) => x / 2], less: [(x) => x + 1, (x) => Math.max(0, x - 12)], times: [(x) => x * 1.04, (x) => x / 2] };
export function path(rule, start, n) { const out = [start], [up, down] = RULES[rule]; let p = start; for (let i = 0; i < n; i++) { const f = p[0] + p[1] > ROAD ? down : up; p = [f(p[0]), f(p[1])]; out.push(p); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let rule = 'halve', start = [8, 62]; const N = 300; let P, redraw = () => {}; const hand = { name: 'The start', at: () => P.at(...start), move: (x, y) => { start = [Math.max(1, Math.min(99, P.u(x))), Math.max(1, Math.min(99, P.v(y)))]; redraw(); } };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? h - 26 - 40 : Math.min(w - 60, 270); P = plane([40, 26, side, side], [0, 100, 0, 100]); const L = path(rule, start, N); axes(c, P, { xs: [1e-9, 50, 100], ys: [1e-9, 50, 100] }); say(c, 'second sender', 0, 9, { size: 12 }); say(c, 'first sender', P.box[0] + side / 2, P.box[1] + side + 28, { size: 12, align: 'center' });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, P.at(0, 100), P.at(100, 0)); line(c, P.at(0, 0), P.at(100, 100)); c.setLineDash([]); say(c, 'equal', P.x(88) - 6, P.y(88) - 8, { size: 12, align: 'right' }); say(c, 'the road is full', P.x(67) + 7, P.y(33) - 5, { size: 12 });
    L.slice(1).forEach((p, i) => { c.strokeStyle = color('one'); c.globalAlpha = 0.25 + (0.75 * i) / N; c.lineWidth = 1.75; line(c, P.at(...L[i]), P.at(...p)); }); c.globalAlpha = 1; dot(c, P.at(...start), color('two'), { r: hand.focused ? 9 : 7 }); dot(c, P.at(...L[N]), color('one'), { r: 6 });
    const T = wide ? plane([side + 100, 26, w - side - 112, h - 26 - 40], [0, 160, 0, 100]) : plane([40, side + 96, w - 50, h - side - 96 - 36], [0, 100, 0, 100]); axes(c, T, { xs: wide ? [1e-9, 50, 100, 150] : [1e-9, 50, 100], ys: [1e-9, 50, 100] }); say(c, 'packets in each round', T.box[0] - 34, T.box[1] - 16, { size: 12 }); say(c, 'rounds', T.box[0] + T.box[2] / 2, T.box[1] + T.box[3] + 28, { size: 12, align: 'center' });
    for (const [q, ink] of [[0, 'three'], [1, 'four']]) { c.strokeStyle = color(ink); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= T.view[1]; i++) c[i ? 'lineTo' : 'moveTo'](T.x(i), T.y(L[i][q])); c.stroke(); }
    const [a, b] = L[N], d0 = Math.abs(start[0] - start[1]), d = Math.abs(a - b); out.innerHTML = rule === 'halve' ? `The difference was ${d0.toFixed(0)} at the beginning. Each time the road is overfull it’s cut in half, and after ${N} rounds it’s <b>${d < 0.05 ? 'nearly 0' : d.toFixed(1)}</b>.` : rule === 'less' ? `Both add 1, and both take away 12. So the difference stays: it was ${d0.toFixed(0)}, and it’s still <b>${d.toFixed(0)}</b>${Math.min(a, b) < 1 ? ', and one of them has nothing left' : ''}.` : `Both grow by 4%, and both are halved. So the ratio stays: it was ${(Math.max(...start) / Math.max(0.5, Math.min(...start))).toFixed(1)}, and it’s still <b>${(Math.max(a, b) / Math.max(1e-9, Math.min(a, b))).toFixed(1)}</b>.`;
  }, (w) => (w >= 560 ? 320 : Math.min(w - 60, 270) + 96 + 130 + 36));
  handles(canvas, [hand]); choices($('.seg', fig), rule, (v) => { rule = v; redraw(); }); redraw();
}
