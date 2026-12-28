// Four signs seen along a road. The same bit order is used for every diagram.
import { $, $$, choices, color, onCanvas, say, slider } from './kit.js';

export const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
export const signs = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
export const direction = (d) => d > 0 ? 'right' : 'left';
export const paint = (s) => s > 0 ? 'blue' : 'amber';
export const nameOf = ([d, s]) => paint(s) + ' ' + direction(d);
export const centred = (c, t, x, y, ink = 'ink-2', size = 12) => say(c, t, x, y, { align: 'center', ink, size });

export function sign(c, [d, s], x, y, r) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color('paper');
  c.beginPath(); c.roundRect(-r, -r * .7, 2 * r, r * 1.4, r * .14); c.fill();
  c.scale(r * d, r);
  c.fillStyle = color(s > 0 ? 'one' : 'two');
  c.beginPath(); c.moveTo(-.73, -.14);
  for (const p of [[.14, -.14], [.14, -.47], [.78, 0], [.14, .47], [.14, .14], [-.73, .14]]) c.lineTo(...p);
  c.closePath(); c.fill();
  c.restore();
}

/** An image of signed pixels. An empty pixel lies halfway between the two inks. */
export function picture(c, a, x, y, side, hidden = new Set()) {
  const size = side / 12;
  for (let i = 0; i < 144; i++) {
    const xx = i % 12, yy = Math.floor(i / 12), u = x + size * xx, v = y + size * yy;
    const mask = hidden.has(patch(i));
    c.fillStyle = color(mask ? 'panel-2' : 'paper'); c.fillRect(u, v, size + .3, size + .3);
    if (mask || !a[i]) continue;
    c.fillStyle = color(a[i] > 0 ? 'one' : 'two');
    c.globalAlpha = Math.min(1, Math.abs(a[i])); c.fillRect(u, v, size, size); c.globalAlpha = 1;
  }
}

export const patch = (i) => Math.floor(i / 36) * 4 + Math.floor((i % 12) / 3);

// Same raster as tools/representation/signs.py. Omit the number and noise for the mask example.
export function pixels([d, ink], dx = 0, dy = 0, tag = null) {
  return seq(144, (i) => {
    const x = i % 12, y = Math.floor(i / 12);
    if (!y && tag !== null) return (tag >> x) & 1 ? .45 : -.45;
    const a = (x - 5 - dx) * d, b = Math.abs(y - 6 - dy);
    return ((!b && Math.abs(a) <= 3) || (a + b === 3 && b <= 3)) ? ink : 0;
  });
}

/** Wire a small figure to its existing chapter controls. The labels and defaults live in the HTML. */
export function exhibit(fig, height, draw, { format = [], action, prepare } = {}) {
  const canvas = $('canvas', fig), out = $('.readout', fig), inputs = [], modes = [];
  let repaint = () => {};
  $$('.seg', fig).forEach((el, i) => {
    modes[i] = el.dataset.start ?? $('button', el).dataset.value;
    choices(el, modes[i], (v) => { modes[i] = v; repaint(); });
  });
  $$('.slider', fig).forEach((el, i) => slider(el, (v) => { inputs[i] = v; repaint(); }, format[i]));
  $$('.fig-controls > .button', fig).forEach((el, i) => el.addEventListener('click', () => { action(i, inputs, modes); repaint(); }));
  prepare?.(canvas, () => repaint());
  repaint = onCanvas(canvas, (c, w, h) => {
    const text = draw(c, w, h, inputs, modes);
    if (out.innerHTML !== text) out.innerHTML = text;
  }, typeof height === 'function' ? height : () => height);
}
