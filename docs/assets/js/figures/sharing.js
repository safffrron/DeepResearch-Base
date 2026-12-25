// A layer from twelve pixels in a row to twelve outputs: connected with everything, only with neighbours, or with the same weights everywhere. And its matrix.

import { $, choices, line, onCanvas, rgb, say, slider } from '../kit.js';
import { css } from '../hues.js';

export const N = 12;
/** The number of the weight that connects output i with input j, or -1 if there is none. Equal numbers are the same weight. */
export const weightAt = (kind, i, j) => (kind === 'dense' ? i * N + j : Math.abs(i - j) > 1 ? -1 : kind === 'local' ? i * N + j : j - i + 1);
export const different = (kind) => new Set(Array.from({ length: N * N }, (_, q) => weightAt(kind, Math.floor(q / N), q % N)).filter((v) => v >= 0)).size;
export const sideOf = (v) => Math.round(8 * 128 ** (v / 100));
/** The weights from a picture with n x n pixels to n x n outputs, with windows of 3 x 3 pixels, cut off at the edges. */
export const weightsFor = (kind, n) => (kind === 'dense' ? n ** 4 : kind === 'local' ? (3 * n - 2) ** 2 : 9);
export const large = (v) => (v < 1e6 ? v.toLocaleString('en-US') : v < 1e9 ? `${+(v / 1e6).toPrecision(3)} million` : v < 1e12 ? `${+(v / 1e9).toPrecision(3)} billion` : `${+(v / 1e12).toPrecision(3)} trillion`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'dense', n = 40, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const inks = ['one', 'four', 'two', 'three'].map(rgb), wheel = (t) => { const u = (t % 1) * 4, a = Math.floor(u), b = (a + 1) % 4; return css(inks[a].map((v, q) => Math.round(v + (inks[b][q] - v) * (u - a)))); }, ink = (v) => (kind === 'shared' ? css(inks[v]) : wheel(v * 0.381966));
    const wide = w >= 560, W = wide ? w - 290 : w, low = wide ? h - 44 : 172, high = 44, x = (i) => 16 + ((W - 32) * (i + 0.5)) / N;
    say(c, 'Outputs', 8, 12, { size: 11 }); say(c, 'Pixels', 8, low + 28, { size: 11 }); c.lineWidth = kind === 'dense' ? 1.1 : 3; c.globalAlpha = kind === 'dense' ? 0.7 : 1;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = weightAt(kind, i, j); if (v < 0) continue; c.strokeStyle = ink(v); line(c, [x(i), high], [x(j), low]); } c.globalAlpha = 1;
    for (let i = 0; i < N; i++) for (const y of [high, low]) { c.beginPath(); c.arc(x(i), y, wide ? 8 : 6.5, 0, 7); c.fillStyle = css(rgb('panel')); c.fill(); c.strokeStyle = css(rgb('ink-2')); c.lineWidth = 1.75; c.stroke(); }
    const s = wide ? 19 : 17, X = wide ? w - N * s - 14 : (w - N * s) / 2 + 8, Y = wide ? 34 : low + 66; say(c, 'The matrix of the layer', X, Y - 14, { size: 11 });
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = weightAt(kind, i, j); c.fillStyle = v < 0 ? css(rgb('panel-2')) : ink(v); c.globalAlpha = v < 0 ? 0.5 : 1; c.fillRect(X + j * s, Y + i * s, s - 1.5, s - 1.5); } c.globalAlpha = 1;
    out.innerHTML = `${{ dense: 'Every output is connected with every pixel, and each connection has its own weight', local: 'Every output only looks at its neighbours, but each one has its own weights', shared: 'All outputs use the same three weights' }[kind]}: <b>${different(kind)}</b> different weights here. For a picture with ${n.toLocaleString('en-US')} × ${n.toLocaleString('en-US')} pixels and as many outputs, with windows of 3 × 3 pixels, it would be <b>${large(weightsFor(kind, n))}</b>.`;
  }, (w) => (w >= 560 ? 280 : 450));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = sideOf(v); if (ready) redraw(); }, (v) => sideOf(v).toLocaleString('en-US')); ready = true; redraw();
}
