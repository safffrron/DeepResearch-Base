// Stochastic gradient descent on a quadratic, with the same random numbers every time, so that only the step and the
// batch change the picture. In each direction the path ends up with the variance ηs²/(Bλ(2 - ηλ)).

import { $, choices, color, grip, handles, clamp, math, num, onCanvas, slider, withMath } from '../kit.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

const STEPS = 400, CURVES = [0.2, 1], S = 0.5, RING = Math.sqrt(-2 * Math.log(0.1)), gauss = normal(randomFrom('a noisy valley 25')), NOISE = Array.from({ length: STEPS }, () => [gauss(), gauss()]);
export const spread = (eta, batch) => CURVES.map((l) => Math.sqrt((eta * S * S) / (batch * l * (2 - eta * l))));
export function walk(eta, batch, cosine, start) { let x = [...start]; const path = [x]; for (let t = 0; t < STEPS; t++) { const e = cosine ? (eta * (1 + Math.cos((Math.PI * t) / STEPS))) / 2 : eta; x = x.map((v, i) => v - e * (CURVES[i] * v + (S * NOISE[t][i]) / Math.sqrt(batch))); path.push(x); } return path; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let kind = 'flat', eta = 0.6, batch = 1, p = [-2.6, 1.15], o = [0, 0], u = 80, size = [1, 1]; const px = ([x, y]) => [o[0] + x * u, o[1] - y * u], loss = ([x, y]) => (CURVES[0] * x * x + CURVES[1] * y * y) / 2;
  const point = { name: 'Where the path starts', at: () => px(p), move(x, y) { p = [clamp((x - o[0]) / u, -size[0] / 2 / u + 0.1, size[0] / 2 / u - 0.1), clamp((o[1] - y) / u, -size[1] / 2 / u + 0.1, size[1] / 2 / u - 0.1)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.58 : w, ph = wide ? h : w * 0.68; size = [pw, ph]; u = pw / 6.2; o = [pw / 2, ph / 2];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, path = walk(eta, batch, kind === 'cosine', p), late = path.slice(STEPS / 2 + 1), [a, b] = spread(eta, batch);
    c.save(); c.beginPath(); c.rect(0, 0, pw, ph); c.clip(); c.fillStyle = soft; c.globalAlpha = 0.3; c.fillRect(0, 0, pw, ph); c.globalAlpha = 0.5; c.strokeStyle = blue; c.lineWidth = 1; for (let k = 1; k < 16; k++) { c.beginPath(); c.ellipse(...o, (0.3 * k * u) / Math.sqrt(CURVES[0]), 0.3 * k * u, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    c.strokeStyle = grey; c.lineWidth = 1.25; c.lineJoin = 'round'; c.beginPath(); path.slice(0, STEPS / 2 + 1).forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...px(q))); c.stroke(); c.fillStyle = amber; late.forEach((q) => { c.beginPath(); c.arc(...px(q), 2.6, 0, 7); c.fill(); });
    c.strokeStyle = ink; c.lineWidth = 1.75; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(...o, RING * a * u, RING * b * u, 0, 0, 7); c.stroke(); c.setLineDash([]); c.restore(); grip(c, point.at(), ink, point.focused);
    // the loss, raw and averaged over 25 steps
    const L = path.map(loss), gx = (wide ? pw : 0) + 48, gy = wide ? 42 : ph + 42, gw = w - gx - 12, gh = h - gy - 28, low = -4.5, high = 0.6, X = (t) => gx + (t / STEPS) * gw, Y = (v) => gy + ((high - clamp(Math.log10(Math.max(v, 1e-12)), low, high)) / (high - low)) * gh, floor = CURVES.reduce((s, l) => s + (eta * S * S) / (2 * batch * (2 - eta * l)), 0), mean = (from, to) => L.slice(from, to).reduce((s, v) => s + v, 0) / (to - from);
    let from = gx - 36; c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const [text, tint, dash] of [['Loss', amber, 0], ['Predicted average', ink, 1]]) { c.strokeStyle = tint; c.lineWidth = 2; c.setLineDash(dash ? [4, 3] : []); line([from, gy - 24], [from + 16, gy - 24]); c.setLineDash([]); c.fillStyle = color('ink-2'); c.fillText(text, from + 22, gy - 20); from += c.measureText(text).width + 40; }
    c.lineWidth = 1; for (const e of [0, -1, -2, -3, -4]) { c.strokeStyle = soft; line([gx, Y(10 ** e)], [gx + gw, Y(10 ** e)]); math(c, e ? `10^{${num(e, 0)}}` : '1', gx - 8, Y(10 ** e), { align: 'right', ink: grey, size: 12 }); } c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('0', gx - 3, gy + gh + 15); c.textAlign = 'right'; c.fillText(`${STEPS} steps`, gx + gw, gy + gh + 15);
    c.strokeStyle = amber; c.globalAlpha = 0.45; c.lineWidth = 1; c.beginPath(); L.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke(); c.globalAlpha = 1; c.lineWidth = 2.25; c.beginPath(); for (let t = 12; t <= STEPS - 12; t += 2) c[t > 12 ? 'lineTo' : 'moveTo'](X(t), Y(mean(t - 12, t + 13))); c.stroke(); c.strokeStyle = ink; c.lineWidth = 1.75; c.setLineDash([5, 4]); line([gx, Y(floor)], [gx + gw, Y(floor)]); c.setLineDash([]);
    const inside = late.filter(([x, y]) => (x / a) ** 2 + (y / b) ** 2 <= RING ** 2).length / late.length, slow = (1 - eta * CURVES[0]) ** (STEPS / 2) * Math.abs(p[0]) > 0.5 * a, show = (v) => (v >= 0.0095 ? num(v, 3) : `${num(v / 10 ** Math.floor(Math.log10(v)), 1)} · 10<sup>${num(Math.floor(Math.log10(v)), 0)}</sup>`);
    out.innerHTML = kind === 'cosine' ? `The step falls to zero, and the average loss of the last 25 steps is <b>${show(mean(STEPS - 24, STEPS + 1))}</b>. A constant step would stay around ${show(floor)}.` : slow ? 'With so small a step the path is still on its way when the second half begins.' : `The ring should hold 90% of the dots, and it holds <b>${Math.round(100 * inside)}%</b>. The average loss in the second half is <b>${show(mean(STEPS / 2 + 1, STEPS + 1))}</b>, and theory says ${show(floor)}.`;
  }, (w) => (w >= 560 ? 330 : w * 0.68 + 232));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(one, (v) => { eta = v / 100; redraw(); }, (v) => num(v / 100)); slider(two, (v) => { batch = 2 ** v; redraw(); }, (v) => String(2 ** v)); withMath(redraw);
}
