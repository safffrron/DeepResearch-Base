// Three kinds of residual blocks, with the number of channels between the layers and the number of weights in them.

import { $, arrow, choices, color, onCanvas, say, slider } from '../kit.js';

export const channels = (v) => 16 * 2 ** v;
/** The layers of a block: the size of the filters, the channels in and out, and the number of groups. */
export const block = (kind, C, r) => (kind === 'plain' ? [[3, C, C, 1], [3, C, C, 1]] : kind === 'narrow' ? [[1, C, C / r, 1], [3, C / r, C / r, 1], [1, C / r, C, 1]] : [[3, C, C, C], [1, C, C, 1], [3, C, C, C], [1, C, C, 1]]);
/** Weights without biases. */
export const weigh = ([k, a, b, g]) => (k * k * a * b) / g;
export const total = (kind, C, r) => block(kind, C, r).reduce((s, l) => s + weigh(l), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sc, sr] = fig.querySelectorAll('.slider'); let kind = 'narrow', C = 256, r = 4, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const B = block(kind, C, r), wide = w >= 560, X = wide ? 190 : 104, most = wide ? 200 : 128, side = wide ? 455 : 206, step = (h - 74) / B.length, y = (i) => h - 34 - i * step, long = (q) => Math.max(3, (most * q) / 512), T = 2 * 9 * C * C;
    say(c, 'Channels', wide ? X + most / 2 + 7 : 8, 11, { size: 11 }); say(c, wide ? 'Weights of the layers (areas)' : 'Weights (areas)', side, 11, { size: 11 }); const all = [C, ...B.map((l) => l[2])], tall = 11;
    B.forEach(([k, a, b, g], i) => { c.fillStyle = color(k === 3 ? 'one' : 'two'); c.globalAlpha = 0.3; c.beginPath(); c.moveTo(X - long(a) / 2, y(i) - tall / 2); c.lineTo(X + long(a) / 2, y(i) - tall / 2); c.lineTo(X + long(b) / 2, y(i + 1) + tall / 2); c.lineTo(X - long(b) / 2, y(i + 1) + tall / 2); c.fill(); c.globalAlpha = 1; const m = (y(i) + y(i + 1)) / 2; say(c, `${k} × ${k}${g > 1 ? (wide ? ' for each channel' : ' each') : ''}`, X, m, { align: 'center', size: 12, ink: 'ink-strong' });
      const q = weigh(B[i]), z = Math.sqrt((q / T) * (wide ? 5400 : 3000)); c.fillStyle = color(k === 3 ? 'one' : 'two'); c.fillRect(side, m - z / 2, z, z); say(c, q.toLocaleString('en-US'), side + Math.max(z, 4) + 8, m, { size: 12, ink: 'ink-2' }); });
    all.forEach((q, i) => { c.fillStyle = color('ink-strong'); c.fillRect(X - long(q) / 2, y(i) - tall / 2, long(q), tall); say(c, String(q), X + Math.max(long(q), 12) / 2 + 7, y(i), { size: 11 }); });
    const L = X - most / 2 - (wide ? 34 : 16); c.strokeStyle = color('three'); c.lineWidth = 2.5; c.beginPath(); c.moveTo(X - long(C) / 2 - 3, y(0)); c.lineTo(L, y(0)); c.lineTo(L, y(B.length)); c.stroke(); arrow(c, [L, y(B.length)], [X - long(C) / 2 - 4, y(B.length)], color('three')); say(c, 'x', X, h - 12, { align: 'center', size: 12, ink: 'ink-2' }); say(c, 'x + f(x)', X, y(B.length) - 17, { align: 'center', size: 12, ink: 'ink-2' });
    const now = total(kind, C, r), base = total('plain', C, r); out.innerHTML = kind === 'plain' ? `Two 3 × 3 layers with ${C} channels have <b>${base.toLocaleString('en-US')}</b> weights.` : `${kind === 'narrow' ? `The block narrows ${C} channels to ${C / r}` : 'Each channel has its own 3 × 3 filter, and 1 × 1 layers mix the channels'}. It has <b>${now.toLocaleString('en-US')}</b> weights in place of ${base.toLocaleString('en-US')}, ${now < base ? `<b>${+(base / now).toPrecision(2)} times</b> fewer` : 'so it saves nothing'}.${kind === 'narrow' && r > 1 ? ` Without the green road at most ${C / r} of ${C} directions would get through.` : ''}`;
  }, (w) => (w >= 560 ? 320 : 330));
  choices($('.seg', fig), kind, (v) => { kind = v; sr.style.display = v === 'narrow' ? '' : 'none'; redraw(); }); slider(sc, (v) => { C = channels(v); if (ready) redraw(); }, (v) => channels(v)); slider(sr, (v) => { r = 2 ** v; if (ready) redraw(); }, (v) => (v ? `${2 ** v} times` : 'not at all')); ready = true; redraw();
}
