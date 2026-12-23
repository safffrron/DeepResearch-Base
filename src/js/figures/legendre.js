// A function described by its tangents. Left, a line of slope s touches the graph from below. Right, minus its height
// at zero, drawn over s: the convex conjugate.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';

const CASES = {
  bowl: { f: (x) => 1.2 * x * x, slopes: [-2.5, 3.2], s: 1.7 },
  corner: { f: (x) => 0.9 * Math.abs(x - 0.5) + 0.2 * x * x - 0.35, slopes: [-1.75, 2], s: 0.45 },
  exp: { f: Math.exp, slopes: [0.02, 3.1], s: 1.9 },
  wave: { f: (x) => 0.5 * (x * x - 1) ** 2 + 0.22 * x + 0.12, slopes: [-2.2, 2.6], s: 0.62 },
}, X = [-2.1, 2.1], Y = [-1.75, 2.45];
/** Where a line of slope s touches f from below: the x with the largest s·x - f(x), first on a grid and then exactly. */
export function touch(f, s, n = 900) { let k = 0, top = -Infinity; const at = (i) => -3.4 + (6.8 * i) / n, v = (x) => s * x - f(x); for (let i = 0; i <= n; i++) if (v(at(i)) > top) { top = v(at(i)); k = i; } let a = at(Math.max(0, k - 1)), b = at(Math.min(n, k + 1)); for (let i = 0; i < 60; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (v(p) < v(q)) a = p; else b = q; } return (a + b) / 2; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), made = {}, slopes = {};
  let name = 'bowl', L = [0, 0, 1, 1], R = [0, 0, 1, 1];
  const table = () => (made[name] ??= Array.from({ length: 241 }, (_, i) => { const { f, slopes: [a, b] } = CASES[name], s = a + ((b - a) * i) / 240, x = touch(f, s); return [s, s * x - f(x), x]; })), slope = () => slopes[name] ?? CASES[name].s;
  const S = [-2.5, 3.2], left = (x, y) => [L[0] + ((x - X[0]) / (X[1] - X[0])) * L[2], L[1] + ((Y[1] - y) / (Y[1] - Y[0])) * L[3]], right = (s, y) => [R[0] + ((s - S[0]) / (S[1] - S[0])) * R[2], R[1] + ((Y[1] - y) / (Y[1] - Y[0])) * R[3]];
  const now = () => { const { f } = CASES[name], s = slope(), x = touch(f, s); return { f, s, x, star: s * x - f(x) }; };
  const points = [
    { name: 'The point of the graph', at: () => { const { f, x } = now(); return left(x, f(x)); }, move(px) { const x = X[0] + ((px - L[0]) / L[2]) * (X[1] - X[0]), old = now(); if (Math.abs(x - old.x) < 1e-3) return redraw(); const [a, b] = CASES[name].slopes; let low = a, high = b; for (let i = 0; i < 40; i++) { const s = (low + high) / 2; if (touch(CASES[name].f, s, 300) < x) low = s; else high = s; } const near = [low, high].sort((p, q) => Math.abs(touch(CASES[name].f, p) - x) - Math.abs(touch(CASES[name].f, q) - x)); slopes[name] = clamp(near[0], a, b); redraw(); } },
    { name: 'The slope', at: () => { const { s, star } = now(); return right(s, star); }, move(px) { slopes[name] = clamp(S[0] + ((px - R[0]) / R[2]) * (S[1] - S[0]), ...CASES[name].slopes); redraw(); } },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? (w - 30) / 2 : w, ph = wide ? h - 26 : (h - 78) / 2; L = [0, 26, pw, ph]; R = wide ? [pw + 30, 26, pw, ph] : [0, ph + 78, w, ph];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, { f, s, x, star } = now(), T = table();
    for (const [box, put, text] of [[L, left, 'The function, and a line of slope s'], [R, right, 'The conjugate, over all slopes s']]) { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(text, box[0], box[1] - 12); c.fillStyle = soft; c.globalAlpha = 0.3; c.fillRect(...box); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line([box[0], put(0, 0)[1]], [box[0] + box[2], put(0, 0)[1]]); line([put(0, 0)[0], box[1]], [put(0, 0)[0], box[1] + box[3]]); }
    c.save(); c.beginPath(); c.rect(...L); c.clip();
    // the parts that no line ever touches from below
    const steps = 420, xs = Array.from({ length: steps + 1 }, (_, i) => X[0] + ((X[1] - X[0]) * i) / steps); c.strokeStyle = blue; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); xs.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...left(v, f(v)))); c.stroke();
    if (name === 'wave') { let gap = [0, 0, 0]; T.forEach((t, i) => { if (i && t[2] - T[i - 1][2] > gap[0]) gap = [t[2] - T[i - 1][2], T[i - 1][2], t[2]]; }); c.strokeStyle = color('panel'); c.lineWidth = 4; const hidden = xs.filter((v) => v > gap[1] && v < gap[2]); c.beginPath(); hidden.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...left(v, f(v)))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 2; c.setLineDash([2, 5]); c.lineCap = 'round'; c.beginPath(); hidden.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...left(v, f(v)))); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    c.strokeStyle = amber; c.lineWidth = 2.25; line(left(-4, -4 * s - star), left(4, 4 * s - star)); c.restore();
    const zero = left(0, 0), foot = left(0, -star); if (Math.abs(star) > 0.03 && foot[1] > L[1] && foot[1] < L[1] + L[3]) { c.strokeStyle = green; c.lineWidth = 4; line(zero, foot); math(c, '-f^*(s)'.replace('-', '−'), zero[0] + (s > 0 ? -12 : 12), (zero[1] + foot[1]) / 2, { align: s > 0 ? 'right' : 'left', ink: green, size: 16 }); }
    c.save(); c.beginPath(); c.rect(...R); c.clip(); c.strokeStyle = blue; c.lineWidth = 2.5; c.beginPath(); T.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](...right(a, b))); c.stroke(); c.strokeStyle = green; c.lineWidth = 4; if (Math.abs(star) > 0.03) line(right(s, 0), right(s, star)); c.restore();
    math(c, 'x', L[0] + L[2] - 10, zero[1] + 15, { align: 'right', ink: grey, size: 15 }); math(c, 's', R[0] + R[2] - 10, right(0, 0)[1] + 15, { align: 'right', ink: grey, size: 15 });
    points.forEach((p) => grip(c, p.at(), ink, p.focused));
    const flat = name === 'corner' && Math.abs(x - 0.5) < 1e-4, jump = name === 'wave' && Math.min(...T.map((t, i) => (i && t[2] - T[i - 1][2] > 0.3 ? Math.abs((t[0] + T[i - 1][0]) / 2 - s) : 9))) < 0.012;
    out.innerHTML = `The line of slope <i>s</i> = <b>${num(s)}</b> touches at <i>x</i> = <b>${num(x)}</b>, and <i>f</i>*(<i>s</i>) = <b>${num(star)}</b>. ${flat ? 'It has turned around the corner, so the conjugate is straight here, with slope 0.50.' : jump ? 'At this slope it touches in two places, and the conjugate has a corner.' : `The slope of the conjugate at <i>s</i> is ${num(x)} again.`}`;
  }, (w) => (w >= 560 ? (w - 30) / 2 + 26 : 2 * w * 0.86 + 78));
  handles(canvas, points); choices($('.seg', fig), name, (v) => { name = v; redraw(); }); withMath(redraw);
}
