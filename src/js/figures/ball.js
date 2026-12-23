// Three ways down the same valley: plain gradient descent, the heavy ball, and Nesterov's method, all with the same step.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';
import { contours, trace } from '../landscape.js';

const STEPS = 160, SHOWN = 100, VALLEYS = {
  long: { f: (x, y) => (0.02 * x * x + y * y) / 2, g: ([x, y]) => [0.02 * x, y], eta: 1, start: [-2.5, 0.9], end: [0, 0], levels: [0.002, 0.01, 0.03, 0.07, 0.13, 0.22, 0.34, 0.5, 0.7, 0.95] },
  bent: { f: (x, y) => (y - 0.35 * x * x + 0.9) ** 2 / 2 + 0.015 * (x - 2) ** 2, g: ([x, y]) => { const r = y - 0.35 * x * x + 0.9; return [-0.7 * x * r + 0.03 * (x - 2), r]; }, eta: 0.22, start: [-2.4, 0.4], end: [2, 0.5], levels: [0.003, 0.015, 0.05, 0.11, 0.2, 0.33, 0.5, 0.75, 1.1, 1.6] },
};
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let name = 'long', beta = 0.86, p = [...VALLEYS.long.start], o = [0, 0], u = 100, size = [600, 260]; const px = (x, y) => [o[0] + x * u, o[1] - y * u];
  const point = { name: 'Where all three start', at: () => px(...p), move(x, y) { p = [clamp((x - o[0]) / u, -size[0] / 2 / u + 0.08, size[0] / 2 / u - 0.08), clamp((o[1] - y) / u, -size[1] / 2 / u + 0.08, size[1] / 2 / u - 0.08)]; redraw(); } };
  const run = (b, ahead) => { const V = VALLEYS[name], path = [[...p]]; let x = [...p], old = [...p]; for (let t = 0; t < STEPS; t++) { const y = [0, 1].map((i) => x[i] + b * (x[i] - old[i])), g = V.g(ahead ? y : x); old = x; x = y.map((v, i) => clamp(v - V.eta * g[i], -1e3, 1e3)); path.push(x); } return path; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ph = wide ? w * 0.4 : w * 0.5; size = [w, ph]; u = w / 6; o = [w / 2, ph / 2]; const V = VALLEYS[name], X = w / 2 / u, Y = ph / 2 / u;
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    c.save(); c.beginPath(); c.rect(0, 0, w, ph); c.clip(); c.fillStyle = soft; c.globalAlpha = 0.3; c.fillRect(0, 0, w, ph); c.globalAlpha = 0.55; contours(V.f, V.levels, [-X, X, -Y, Y], 110).forEach((l) => trace(c, l, px, blue, 1)); c.globalAlpha = 1;
    const runs = [['Gradient descent', run(0, false), grey], ['Heavy ball', run(beta, false), amber], ['Nesterov', run(beta, true), color('three')]];
    for (const [, path, tint] of runs) { c.strokeStyle = c.fillStyle = tint; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); path.slice(0, SHOWN + 1).forEach((q, t) => c[t ? 'lineTo' : 'moveTo'](...px(...q))); c.stroke(); path.slice(1, 60).forEach((q, t) => { c.beginPath(); c.arc(...px(...q), Math.max(1.2, 2.8 - t / 30), 0, 7); c.fill(); }); }
    c.restore(); c.beginPath(); c.arc(...px(...V.end), 4.5, 0, 7); c.fillStyle = ink; c.fill(); grip(c, point.at(), ink, point.focused);
    // the three losses
    const gx = 44, gy = ph + 40, gw = w - 58, gh = h - gy - 28, low = -12, high = 1, y = (v) => gy + ((high - clamp(Math.log10(Math.max(v, 1e-30)), low, high)) / (high - low)) * gh; c.lineWidth = 1; for (let e = 0; e >= low; e -= 4) { c.strokeStyle = soft; line([gx, y(10 ** e)], [gx + gw, y(10 ** e)]); math(c, `10^{${num(e, 0)}}`, gx - 8, y(10 ** e), { align: 'right', ink: grey, size: 12 }); }
    let at = wide ? gx : 0; c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const [text, , tint] of runs) { c.fillStyle = tint; c.beginPath(); c.arc(at + 4, gy - 18, 4, 0, 7); c.fill(); c.fillStyle = color('ink-2'); c.fillText(text, at + 13, gy - 14); at += c.measureText(text).width + (wide ? 32 : 25); }
    const end = runs.map(([, path, tint]) => { c.strokeStyle = tint; c.lineWidth = 2; c.beginPath(); path.forEach((q, t) => c[t ? 'lineTo' : 'moveTo'](gx + (t / STEPS) * gw, y(V.f(...q)))); c.stroke(); return V.f(...path[SHOWN]); });
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('0', gx - 3, gy + gh + 15); c.textAlign = 'right'; c.fillText(`${STEPS} steps`, gx + gw, gy + gh + 15);
    const show = (v) => { if (v > 1e3) return 'far away'; const e = Math.floor(Math.log10(v)); return v > 0.01 ? num(v, 3) : `${num(v / 10 ** e, 1)} · 10<sup>${num(e, 0)}</sup>`; };
    out.innerHTML = beta === 0 ? 'Without momentum all three are the same.' : `The loss after ${SHOWN} steps: <b>${show(end[0])}</b> for gradient descent, <b>${show(end[1])}</b> for the heavy ball, and <b>${show(end[2])}</b> for Nesterov’s method.`;
  }, (w) => (w >= 560 ? w * 0.4 + 200 : w * 0.5 + 196));
  handles(canvas, [point]); choices($('.seg', fig), name, (v) => { name = v; p = [...VALLEYS[v].start]; redraw(); }); slider($('.slider', fig), (v) => { beta = v / 100; redraw(); }, (v) => num(v / 100)); withMath(redraw);
}
