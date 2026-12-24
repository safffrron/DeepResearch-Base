// Three logits, their softmax, and the push that each of two losses gives to the logits.

import { $, arrow, choices, clamp, color, handles, line, num, onCanvas, say } from '../kit.js';
import { softmax } from '../net.js';

const RIGHT = 0, TOP = 8, RATE = 1;
/** The value of the loss and its gradient with respect to the logits z, if the class 0 is the right one. */
export function pull(z, kind) { const p = softmax(z), e = p.map((v, k) => v - (k === RIGHT ? 1 : 0)); if (kind === 'entropy') { const top = Math.max(...z); return { p, loss: top + Math.log(z.reduce((s, v) => s + Math.exp(v - top), 0)) - z[RIGHT], g: e }; } const m = p.reduce((s, v, k) => s + v * e[k], 0); return { p, loss: e.reduce((s, v) => s + v * v, 0) / 2, g: p.map((v, k) => v * (e[k] - m)) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let kind = 'entropy', z = [-3, 5, 1], steps = 0, P = null;
  const points = z.map((_, k) => ({ name: `The logit of class ${k + 1}`, at: () => (P ? [P.x(k), P.y(z[k])] : [-999, -999]), move(px, py) { const v = clamp(P.v(py), -TOP, TOP); if (Math.abs(v - z[k]) > 1e-9) steps = 0; z[k] = v; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, H = h - 118, mid = 14 + H / 2, unit = H / 2 / TOP, x = (k) => (w * (k + 0.5)) / 3, bar = Math.min(74, w / 5.2), { p, loss, g } = pull(z, kind); P = { x, y: (v) => mid - v * unit, v: (py) => (mid - py) / unit }; c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [0, mid], [w, mid]); say(c, 'Logits', 0, 8, { size: 11 }); say(c, '0', 2, mid - 9, { size: 11 });
    z.forEach((v, k) => { const good = k === RIGHT, ink = color(good ? 'three' : 'one'), y = P.y(v); c.fillStyle = ink; c.globalAlpha = 0.3; c.fillRect(x(k) - bar / 2, Math.min(mid, y), bar, Math.abs(y - mid)); c.globalAlpha = 1; c.fillStyle = ink; c.beginPath(); c.arc(x(k), y, points[k].focused ? 11 : 9, 0, 7); c.fill(); const long = clamp(-g[k] * 62, -62, 62), ax = x(k) + bar / 2 + 12; if (Math.abs(long) > 3) arrow(c, [ax, y], [ax, y - long], color('four'), { width: 3, head: Math.min(10, Math.abs(long) * 0.7) }); else { c.fillStyle = color('four'); c.beginPath(); c.arc(ax, y, 2.5, 0, 7); c.fill(); } if (wide) say(c, num(v, 1), x(k) - bar / 2 - 6, y, { align: 'right', size: 12, ink: 'ink-2' }); else say(c, num(v, 1), x(k), y + (v >= 0 ? -19 : 20), { align: 'center', size: 12, ink: 'ink-2' }); });
    const base = h - 24, tall = 56; say(c, 'Probabilities', 0, base - tall - 14, { size: 11 }); p.forEach((v, k) => { c.fillStyle = color('panel-2'); c.fillRect(x(k) - bar / 2, base - tall, bar, tall); c.fillStyle = color(k === RIGHT ? 'three' : 'one'); c.fillRect(x(k) - bar / 2, base - tall * v, bar, tall * v); const text = `${num(100 * v, v < 0.01 && v > 0 ? 2 : 0)}%`; if (wide) say(c, text, x(k) + bar / 2 + 6, base - 6, { size: 12, ink: 'ink-2' }); else say(c, text, x(k), base - tall + 11, { align: 'center', size: 12, ink: v > 0.75 ? 'panel' : 'ink-strong' }); say(c, k === RIGHT ? (wide ? 'Class 1 (right)' : '1 (right)') : `${wide ? 'Class ' : ''}${k + 1}`, x(k), base + 14, { align: 'center', size: 12, ink: 'ink-2' }); });
    const size = Math.hypot(...g); out.innerHTML = `The loss is <b>${num(loss, 3)}</b>, and the push has the length <b>${size < 0.001 && size > 0 ? 'less than 0.001' : num(size, 3)}</b>.${steps ? ` After ${steps} ${steps === 1 ? 'step' : 'steps'}, the right class has ${num(100 * p[RIGHT], p[RIGHT] < 0.01 ? 2 : 0)}%.` : ''} ${kind === 'entropy' ? 'It is always what the network said, minus what was true.' : p[RIGHT] < 0.02 ? 'The network is wrong and sure, and next to nothing comes back.' : 'It is weak where the softmax is flat.'}`;
  }, (w) => (w >= 560 ? 390 : 360));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; steps = 0; redraw(); }); button.addEventListener('click', () => { const { g } = pull(z, kind); z = z.map((v, k) => clamp(v - RATE * g[k], -TOP, TOP)); steps++; redraw(); }); redraw();
}
