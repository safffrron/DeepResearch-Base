// Both eigenvalues are below one, so the powers of this matrix go to zero. On the way there they can grow first.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';
import { svd2 } from '../linalg.js';

const STEPS = 60;
const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 5 ? 5 : 10) * p; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let size = 0.9, corner = 5, k = 9, box = [0, 0, 1, 1], top = 1, norms = [];
  const px = (s, v) => [box[0] + (s / STEPS) * box[2], box[1] + box[3] * (1 - v / top)];
  const point = { name: 'Step', at: () => px(k, norms[k] ?? 0), move: (x) => { k = clamp(Math.round(((x - box[0]) / box[2]) * STEPS), 0, STEPS); redraw(); } };
  const measure = () => { norms = Array.from({ length: STEPS + 1 }, (_, s) => svd2([[size ** s, s ? s * corner * size ** (s - 1) : 0], [0, size ** s]]).s[0]); top = nice(Math.max(...norms) * 1.02); };
  measure();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    box = [34, 26, w - 48, h - 72];
    const grey = color('ink-3'), blue = color('one'), amber = color('two'), [x, y, W, H] = box;
    c.font = '12px "IBM Plex Sans", sans-serif'; c.lineWidth = 1; c.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) { const v = (top * i) / 4, [, b] = px(0, v); c.strokeStyle = i ? color('panel-2') : grey; c.beginPath(); c.moveTo(x, b); c.lineTo(x + W, b); c.stroke(); c.fillStyle = grey; c.textAlign = 'right'; c.fillText(String(Number(v.toPrecision(3))), x - 8, b); }
    c.textAlign = 'center'; for (let s = 0; s <= STEPS; s += 10) c.fillText(String(s), px(s, 0)[0], y + H + 15);
    c.textAlign = 'left'; c.fillText('steps', x - 4, y + H + 34);
    const curve = (f, ink, dash = []) => { c.strokeStyle = ink; c.lineWidth = 2; c.setLineDash(dash); c.beginPath(); for (let s = 0; s <= STEPS; s++) c[s ? 'lineTo' : 'moveTo'](...px(s, Math.min(f(s), top * 1.2))); c.stroke(); c.setLineDash([]); };
    c.save(); c.beginPath(); c.rect(x, y - 8, W + 8, H + 10); c.clip(); curve((s) => size ** s, amber, [5, 4]); curve((s) => norms[s], blue); c.restore();
    const [a, b] = point.at(), l = [px(k, size ** k)[0], px(k, size ** k)[1]];
    c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(a, y); c.lineTo(a, y + H); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(...l, 4, 0, 7); c.fillStyle = amber; c.fill(); grip(c, [a, b], blue, point.focused);
    const right = a < x + W * 0.72;
    math(c, `‖A^{${k}}‖ = ${norms[k].toFixed(2)}`, a + (right ? 14 : -14), clamp(b - 14, 12, h - 40), { align: right ? 'left' : 'right', ink: blue });
    if (Math.abs(b - l[1]) > 34) math(c, `${num(size)}^{${k}} = ${(size ** k).toFixed(2)}`, a + (right ? 14 : -14), clamp(l[1] - 12, 12, y + H - 12), { align: right ? 'left' : 'right', ink: amber, size: 15 });
    const peak = norms.indexOf(Math.max(...norms));
    out.innerHTML = size >= 1 ? 'An eigenvalue of one or more: nothing dies out any longer.' : peak < 2 && norms[1] <= 1 ? 'The corner is small enough that every step shrinks everything.' : `Both eigenvalues are <b>${num(size)}</b>, so in the end everything shrinks to nothing. But some vector is first stretched <b>${num(norms[peak], 1)}</b> times, at step <b>${peak}</b>.`;
  }, (w) => (w >= 560 ? 310 : 280));

  handles(canvas, [point]);
  slider(one, (v) => { size = v / 100; measure(); redraw(); }, (v) => num(v / 100));
  slider(two, (v) => { corner = v / 10; measure(); redraw(); }, (v) => num(v / 10, 1));
  withMath(redraw);
}
