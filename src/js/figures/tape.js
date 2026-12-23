// The program f = x (x² - 3y) + y³ as a graph of five steps, and the derivatives that travel through it: forwards
// from one input, or backwards from the result.

import { $, choices, clamp, color, math, num, onCanvas, slider, withMath } from '../kit.js';

// Each step: what it is made from, how to compute it, and its local derivatives.
const STEPS = {
  a: { from: ['x'], text: 'x^2', value: (v) => v.x ** 2, slopes: (v) => ({ x: 2 * v.x }) },
  b: { from: ['a', 'y'], text: 'a − 3y', value: (v) => v.a - 3 * v.y, slopes: () => ({ a: 1, y: -3 }) },
  c: { from: ['x', 'b'], text: 'x b', value: (v) => v.x * v.b, slopes: (v) => ({ x: v.b, b: v.x }) },
  d: { from: ['y'], text: 'y^3', value: (v) => v.y ** 3, slopes: (v) => ({ y: 3 * v.y ** 2 }) },
  f: { from: ['c', 'd'], text: 'c + d', value: (v) => v.c + v.d, slopes: () => ({ c: 1, d: 1 }) },
};
const ORDER = Object.keys(STEPS), PLACES = { x: [0.07, 0.13], y: [0.07, 0.84], a: [0.275, 0.42], b: [0.5, 0.63], c: [0.71, 0.2], d: [0.57, 0.93], f: [0.93, 0.56] };
const SIDE = { xa: -1, ab: -1, yb: -1, xc: -1, bc: -1, yd: 1, cf: -1, df: 1 }; // on which side of its arrow a number stands
const TALL = { x: [0.15, 0.06], y: [0.85, 0.06], a: [0.5, 0.27], b: [0.5, 0.49], c: [0.15, 0.7], d: [0.85, 0.7], f: [0.5, 0.94] };
const short = (v) => num(v, Math.abs(v % 1) < 1e-9 ? 0 : Math.abs(v * 10 % 1) < 1e-9 ? 1 : 2);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = fig.querySelectorAll('.button'), [sx, sy] = fig.querySelectorAll('.slider');
  let mode = 'x', done = 0, input = { x: 2, y: 1 };
  /** All values, and the derivatives after `done` steps. In reverse the steps come in the opposite order. */
  const state = () => {
    const v = { ...input }; for (const n of ORDER) v[n] = STEPS[n].value(v);
    const g = mode === 'back' ? { f: 1 } : { x: mode === 'x' ? 1 : 0, y: mode === 'y' ? 1 : 0 }, order = mode === 'back' ? [...ORDER].reverse() : ORDER; let last = null;
    for (const n of order.slice(0, done)) { const slopes = STEPS[n].slopes(v); last = { n, slopes, before: { ...g } }; if (mode === 'back') for (const m of STEPS[n].from) g[m] = (g[m] ?? 0) + g[n] * slopes[m]; else g[n] = STEPS[n].from.reduce((s, m) => s + slopes[m] * g[m], 0); }
    return { v, g, last };
  };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, places = wide ? PLACES : TALL, bw = wide ? 88 : 82, bh = 54, { v, g, last } = state(), back = mode === 'back';
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), at = (n) => [clamp(places[n][0] * w, bw / 2 + 1, w - bw / 2 - 1), clamp(places[n][1] * h, bh / 2 + 9, h - bh / 2 - 3)];
    // the arrows, from the edge of one box to the edge of the next
    for (const n of ORDER) for (const m of STEPS[n].from) {
      const p = at(m), q = at(n), d = [q[0] - p[0], q[1] - p[1]], cut = (o) => Math.min((bw / 2 + 5) / Math.max(1e-9, Math.abs(d[0])), (bh / 2 + 5) / Math.max(1e-9, Math.abs(d[1]))) * o, a = [p[0] + d[0] * cut(1), p[1] + d[1] * cut(1)], b = [q[0] - d[0] * cut(1), q[1] - d[1] * cut(1)], on = last?.n === n, [s, e] = back && on ? [b, a] : [a, b];
      const t = Math.atan2(e[1] - s[1], e[0] - s[0]); c.strokeStyle = c.fillStyle = on ? amber : grey; c.globalAlpha = on ? 1 : 0.7; c.lineWidth = on ? 3 : 1.5; c.beginPath(); c.moveTo(...s); c.lineTo(e[0] - 6 * Math.cos(t), e[1] - 6 * Math.sin(t)); c.stroke(); c.beginPath(); c.moveTo(...e); c.lineTo(e[0] - 10 * Math.cos(t - 0.42), e[1] - 10 * Math.sin(t - 0.42)); c.lineTo(e[0] - 10 * Math.cos(t + 0.42), e[1] - 10 * Math.sin(t + 0.42)); c.fill(); c.globalAlpha = 1;
      const l = Math.hypot(...d), far = (!wide && m + n === 'ab' ? 1 : SIDE[m + n]) * 15, spot = [(a[0] + b[0]) / 2 - (d[1] / l) * far * 1.25, (a[1] + b[1]) / 2 + (d[0] / l) * far]; math(c, `×${short(STEPS[n].slopes(v)[m])}`, ...spot, { align: 'center', ink: on ? amber : color('ink-2'), size: 15.5 });
    }
    for (const n of ['x', 'y', ...ORDER]) {
      const [X, Y] = at(n), on = last && (last.n === n || (back && STEPS[last.n].from.includes(n))), has = g[n] !== undefined && (back || n === 'x' || n === 'y' || ORDER.indexOf(n) < done);
      c.fillStyle = color('panel'); c.beginPath(); c.roundRect(X - bw / 2, Y - bh / 2, bw, bh, 9); c.fill(); c.fillStyle = soft; c.globalAlpha = 0.65; c.fill(); c.globalAlpha = 1; c.strokeStyle = on ? amber : n === 'f' || n === 'x' || n === 'y' ? ink : grey; c.lineWidth = on ? 2.25 : 1; c.stroke();
      math(c, STEPS[n] ? `${n} = ${STEPS[n].text}` : n, X, Y - 13, { align: 'center', ink, size: 15.5, on: null });
      math(c, short(v[n]), X - (has ? 9 : 0), Y + 11, { align: has ? 'right' : 'center', ink: blue, size: 16, on: null });
      if (has) { c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.moveTo(X - 1, Y + 3); c.lineTo(X - 1, Y + 19); c.stroke(); math(c, short(g[n]), X + 7, Y + 11, { ink: amber, size: 16, on: null }); }
    }
    // in words
    const it = (n) => `<i>${n}</i>`, mark = back ? '\u0304' : '\u0307', d = (n) => `<i>${n}${mark}</i>`, end = done === ORDER.length; next.disabled = end;
    const par = (x) => (x < 0 ? `(${short(x)})` : short(x));
    out.innerHTML = !done ? (back ? `The values, in blue, come from an ordinary run of the program. Now start at the end with ${d('f')} = 1.` : `Start with ${d('x')} = ${g.x} and ${d('y')} = ${g.y}: only ${it(mode)} is nudged. Blue are the values, amber the derivatives.`)
      : back ? `${it(last.n)} passes its ${short(last.before[last.n])} back: ${STEPS[last.n].from.map((m) => `${d(m)} gets ${short(last.before[last.n])} · ${par(last.slopes[m])}${last.before[m] !== undefined ? ` more and is now <b>${short(g[m])}</b>` : ` = <b>${short(last.before[last.n] * last.slopes[m])}</b>`}`).join(', and ')}.${end ? ` <b>One run gave both derivatives</b>, ${short(g.x)} and ${short(g.y)}.` : ''}`
        : `${d(last.n)} = ${STEPS[last.n].from.map((m) => `${par(last.slopes[m])} · ${par(g[m])}`).join(' + ')} = <b>${short(g[last.n])}</b>.${end ? ` So ∂<i>f</i>/∂${it(mode)} = <b>${short(g.f)}</b>. The other derivative needs another run.` : ''}`;
  }, (w) => (w >= 560 ? 344 : 450));

  next.addEventListener('click', () => { done = Math.min(ORDER.length, done + 1); redraw(); });
  again.addEventListener('click', () => { done = 0; redraw(); });
  choices($('.seg', fig), mode, (v) => { mode = v; done = 0; redraw(); });
  slider(sx, (x) => { input.x = x / 10; redraw(); }, (x) => num(x / 10, 1)); slider(sy, (y) => { input.y = y / 10; redraw(); }, (y) => num(y / 10, 1));
  withMath(redraw);
}
