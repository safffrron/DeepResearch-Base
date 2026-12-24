// The family tree of a few points, for four ways to measure the distance of two groups.

import { $, choices, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { css, hues } from '../hues.js';
import { cutTree, range, tree } from '../structure.js';

export const START = [[0.8, 3.9], [1.5, 4.3], [1.2, 3.2], [1.9, 3.6], [0.6, 3.0], [3.0, 2.5], [4.4, 1.2], [5.1, 1.5], [4.8, 0.6], [5.6, 0.9], [5.3, 2.1], [4.6, 4.2], [5.4, 3.9]];
/** The height at which a merger is drawn. For Ward it is the root of twice the rise, so that two single points are merged at their distance. */
export const height = (t, linkage) => (linkage === 'ward' ? Math.sqrt(2 * t.height) : t.height);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), X = START.map((p) => [...p]), n = X.length; let linkage = 'single', groups = 3, P = null, ready = false;
  const points = X.map((_, i) => ({ name: `Point ${'abcdefghijklm'[i]}`, at: () => (P ? P.at(...X[i]) : [-999, -999]), move(px, py) { X[i] = [clamp(P.u(px), 0.15, 6.05), clamp(P.v(py), 0.15, 4.75)]; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.5 : w, H = (W * 4.9) / 6.2; P = plane([0, 0, W, H], [0, 6.2, 0, 4.9]); const T = tree(X, linkage), L = cutTree(T, n, groups), I = hues(), ink = (i) => css(I[L[i] % 10]); c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(0.5, 0.5, W - 1, H - 1);
    X.forEach((x, i) => { const q = P.at(...x); c.fillStyle = ink(i); c.beginPath(); c.arc(...q, points[i].focused ? 10 : 8, 0, 7); c.fill(); say(c, 'abcdefghijklm'[i], q[0], q[1] + 0.5, { align: 'center', ink: 'panel', size: 11, weight: 600 }); });
    const members = range(n).map((i) => [i]), mid = (g) => members[g].reduce((s, i) => s + X[i][0], 0) / members[g].length; T.forEach((t) => { const [a, b] = mid(t.a) <= mid(t.b) ? [t.a, t.b] : [t.b, t.a]; members.push([...members[a], ...members[b]]); }); const order = members[members.length - 1], heights = T.map((t) => height(t, linkage)), top = heights[n - 2] * 1.12;
    const box = wide ? [W + 40, 24, w - W - 50, H - 52] : [32, H + 30, w - 42, h - H - 56], Q = plane(box, [-0.6, n - 0.4, 0, top]), place = order.reduce((s, i, k) => { s[i] = k; return s; }, []), y = new Array(n).fill(0); say(c, linkage === 'ward' ? 'Root of twice the rise' : 'Distance', box[0] - 24, box[1] - 12, { size: 11 }); const step = [0.5, 1, 2, 5].find((v) => top / v < 6); for (let v = 0; v < top; v += step) say(c, num(v, step < 1 ? 1 : 0), box[0] - 8, Q.y(v), { align: 'right', size: 11 });
    T.forEach((t, k) => { const v = heights[k], [a, b] = [place[t.a], place[t.b]], same = k < n - groups; c.strokeStyle = same ? ink(members[n + k][0]) : color('ink-3'); c.lineWidth = same ? 2.25 : 1.5; line(c, Q.at(a, y[t.a]), Q.at(a, v)); line(c, Q.at(b, y[t.b]), Q.at(b, v)); line(c, Q.at(a, v), Q.at(b, v)); place.push((a + b) / 2); y.push(v); }); order.forEach((i, k) => { c.fillStyle = ink(i); say(c, 'abcdefghijklm'[i], Q.x(k), Q.y(0) + 13, { align: 'center', ink: 'ink-2', size: 12, weight: 600 }); });
    const under = groups === n ? 0 : heights[n - groups - 1], over = groups === 1 ? top : heights[n - groups], cut = (under + over) / 2; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, Q.at(-0.6, cut), Q.at(n - 0.4, cut)); c.setLineDash([]);
    const sizes = range(groups).map((g) => L.filter((v) => v === g).length).sort((a, b) => b - a), list = sizes.length === 1 ? '' : ` of ${sizes.slice(0, -1).join(', ')} and ${sizes[sizes.length - 1]} points`, what = linkage === 'ward' ? 'height' : 'distance'; out.innerHTML = groups === 1 ? `Everything is <b>one group</b>. The last merger happens at the ${what} ${num(heights[n - 2], 2)}.` : `Cut at the ${what} ${num(cut, 2)}: <b>${groups} groups</b>${list}. This division holds between ${num(under, 2)} and ${num(over, 2)}.${over < 1.15 * under ? ' It is a close call.' : ''}`;
  }, (w) => (w >= 560 ? w * 0.5 * (4.9 / 6.2) + 4 : w * (4.9 / 6.2) + 230));
  handles(canvas, points); choices($('.seg', fig), linkage, (v) => { linkage = v; redraw(); }); slider($('.slider', fig), (v) => { groups = v; if (ready) redraw(); }); ready = true; redraw();
}
