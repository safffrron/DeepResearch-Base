// The characteristic function as a centre of mass: a distribution is wound around the unit circle at the speed t.

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell } from '../chance.js';

const TAU = 2 * Math.PI, FAR = 8, fold = (f, reach) => (a, t) => { let s = 0; const m = Math.ceil((reach * t) / TAU) + 1; for (let k = -m; k <= m; k++) s += f((a + TAU * k) / t); return s / t; };
/** For each distribution: its density after winding, at the angle a and the speed t, and its characteristic function [real, imaginary]. */
export const WOUND = {
  bell: { g: fold(bell, 7), psi: (t) => [Math.exp((-t * t) / 2), 0] },
  box: { g: fold((x) => (Math.abs(x) <= 1 ? 0.5 : 0), 1), psi: (t) => [t ? Math.sin(t) / t : 1, 0] },
  coin: { points: (t) => [t, -t], psi: (t) => [Math.cos(t), 0] },
  wait: { g: (a, t) => { const b = ((a % TAU) + TAU) % TAU; return Math.exp(-b / t) / t / (1 - Math.exp(-TAU / t)); }, psi: (t) => [1 / (1 + t * t), t / (1 + t * t)] },
  cauchy: { g: (a, t) => { const r = Math.exp(-t); return (1 - r * r) / (1 + r * r - 2 * r * Math.cos(a)) / TAU; }, psi: (t) => [Math.exp(-t), 0] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'bell', t = 1.44;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = WOUND[kind], wide = w >= 560, size = wide ? h : Math.min(w, 270), o = [wide ? size / 2 : w / 2, size / 2], R = size / 2 - 50, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), at = (r, a) => [o[0] + r * Math.cos(a), o[1] - r * Math.sin(a)];
    c.strokeStyle = soft; c.lineWidth = 1; line(c, at(R, Math.PI), at(R, 0)); line(c, at(R, Math.PI / 2), at(R, -Math.PI / 2)); c.strokeStyle = grey; c.lineWidth = 1.25; c.beginPath(); c.arc(...o, R, 0, 7); c.stroke();
    if (t < 0.03) { c.fillStyle = blue; c.beginPath(); c.arc(...at(R, 0), 8, 0, 7); c.fill(); }
    else if (K.points) for (const a of K.points(t)) { c.fillStyle = blue; c.beginPath(); c.arc(...at(R, a), 8, 0, 7); c.fill(); }
    else { const N = 720, lift = (a) => Math.min(44, 62 * K.g(a, t)); c.beginPath(); for (let i = 0; i <= N; i++) { const a = (i * TAU) / N; c[i ? 'lineTo' : 'moveTo'](...at(R + lift(a), a)); } for (let i = N; i >= 0; i--) c.lineTo(...at(R, (i * TAU) / N)); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; }
    const [re, im] = K.psi(t), m = [o[0] + re * R, o[1] - im * R]; c.strokeStyle = amber; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 300; i++) { const [x, y] = K.psi((t * i) / 300); c[i ? 'lineTo' : 'moveTo'](o[0] + x * R, o[1] - y * R); } c.stroke(); c.strokeStyle = ink; c.lineWidth = 2; line(c, o, m); c.fillStyle = ink; c.beginPath(); c.arc(...m, 6, 0, 7); c.fill();
    // the two coordinates over t
    const gx = wide ? size + 46 : 26, gy = wide ? 34 : size + 30, gw = w - gx - 8, gh = wide ? h - 74 : 130, X = (v) => gx + (v / FAR) * gw, Y = (v) => gy + ((1.08 - v) / 2.16) * gh; for (const v of [-1, 0, 1]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [gx, Y(v)], [gx + gw, Y(v)]); say(c, num(v, 0), gx - 8, Y(v), { align: 'right' }); } for (let v = 0; v <= FAR; v += 2) say(c, String(v), clamp(X(v), gx, gx + gw - 3), gy + gh + 14, { align: 'center' });
    for (const [q, tint] of [[1, amber], [0, blue]]) { c.strokeStyle = tint; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 400; i++) { const v = (FAR * i) / 400; c[i ? 'lineTo' : 'moveTo'](X(v), Y(K.psi(v)[q])); } c.stroke(); } c.strokeStyle = grey; c.lineWidth = 1.25; c.setLineDash([5, 4]); line(c, [X(t), gy], [X(t), gy + gh]); c.setLineDash([]); for (const [v, tint] of [[im, amber], [re, blue]]) { c.fillStyle = tint; c.beginPath(); c.arc(X(t), Y(v), 5, 0, 7); c.fill(); } math(c, 'ψ(t)', gx + gw, gy - 14, { align: 'right', size: 16 });
    const clean = (v) => num(Math.abs(v) < 0.005 ? 0 : v), size2 = Math.hypot(re, im);
    out.innerHTML = `At <i>t</i> = ${num(t)} the centre of mass is at ${clean(re)}${Math.abs(im) < 0.005 ? '' : ` + ${clean(im)}<i>i</i>`}, at a distance of <b>${num(size2)}</b> from the middle.`;
  }, (w) => (w >= 560 ? 300 : Math.min(w, 270) + 180));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { t = v / 25; redraw(); }, (v) => num(v / 25)); withMath(redraw);
}
