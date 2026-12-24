// How many guests can have the host as their nearest neighbour?

import { $, clamp, color, grip, handles, line, num, onCanvas } from '../kit.js';
import { range } from '../structure.js';

/** For every guest the index of the nearest other person: -1 is the host, who sits at [0, 0]. The host wins if the difference is below 3%. */
export const nearest = (G) => G.map((g, i) => { let b = -1, d = Math.hypot(...g) / 1.03; G.forEach((q, j) => { if (j === i) return; const e = Math.hypot(q[0] - g[0], q[1] - g[1]); if (e < d) { d = e; b = j; } }); return b; });
/** The smallest angle between two guests, seen from the host, in degrees. */
export const narrow = (G) => { const a = G.map((g) => Math.atan2(g[1], g[0])).sort((x, y) => x - y); return (180 / Math.PI) * Math.min(...a.map((v, i) => (i ? v - a[i - 1] : v - a[a.length - 1] + 2 * Math.PI))); };
/** n guests at random places, not too near to the host or to each other. */
export function seat(n, random, G = []) { const out = G.slice(0, n); while (out.length < n) for (let t = 0, room = 0.45; ; t++) { if (t > 60) { room *= 0.8; t = 0; } const a = 2 * Math.PI * random(), r = 0.55 + 0.5 * random(), p = [r * 1.35 * Math.cos(a), r * Math.sin(a)]; if (out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > room)) { out.push(p); break; } } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more, less, mix] = fig.querySelectorAll('.fig-controls > .button'), MOST = 9; let n = 5, G = seat(5, Math.random), W = 0, H = 0, s = 1; const at = ([x, y]) => [W / 2 + x * s, H / 2 - y * s];
  const people = range(MOST).map((i) => ({ name: `Guest ${i + 1}`, at: () => (i < n && s ? at(G[i]) : [-999, -999]), move(px, py) { if (i >= n) return; G[i] = [clamp((px - W / 2) / s, -W / 2 / s + 0.09, W / 2 / s - 0.09), clamp((H / 2 - py) / s, -H / 2 / s + 0.09, H / 2 / s - 0.09)]; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    [W, H, s] = [w, h, Math.min(w / 3.1, h / 2.5)]; const N = nearest(G), good = N.filter((v) => v < 0).length, green = color('three'), rose = color('four'); c.fillStyle = color('panel-2'); c.globalAlpha = 0.5; c.beginPath(); c.arc(w / 2, h / 2, 1.05 * s, 0, 7); c.fill(); c.globalAlpha = 1; G.forEach((g, i) => { const q = at(g), to = N[i] < 0 ? [w / 2, h / 2] : at(G[N[i]]); c.strokeStyle = N[i] < 0 ? green : rose; c.lineWidth = 3; line(c, q, [q[0] + (to[0] - q[0]) * (N[i] < 0 ? 1 : 0.55), q[1] + (to[1] - q[1]) * (N[i] < 0 ? 1 : 0.55)]); });
    c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(w / 2, h / 2, 13, 0, 7); c.fill(); G.forEach((g, i) => grip(c, at(g), N[i] < 0 ? green : rose, people[i].focused)); more.disabled = n >= MOST; less.disabled = n <= 2; const angle = narrow(G);
    out.innerHTML = `<b>${good} of ${n}</b> guests have the host as their nearest neighbour. The smallest angle between two of them is ${num(angle, 0)}°.${good === n ? (n < 6 ? ' All are happy. Invite one more.' : ' <b>Perfect.</b> All angles are 60°, and nobody can move.') : n > 6 ? ` With ${n} guests, some angle is always at most ${num(360 / n, 0)}°, so it can’t work.` : ''} Differences below 3% are forgiven.`;
  }, (w) => (w >= 560 ? 330 : 290));
  handles(canvas, people); more.addEventListener('click', () => { n = Math.min(MOST, n + 1); G = seat(n, Math.random, G); redraw(); }); less.addEventListener('click', () => { n = Math.max(2, n - 1); G = G.slice(0, n); redraw(); }); mix.addEventListener('click', () => { G = seat(n, Math.random); redraw(); }); redraw();
}
