// Two pictures are made secret with random bits. If the same bits are used twice, both pictures shine through as soon as one puts the two secrets together.

import { $, choices, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const W = 44, H = 30;
const inTriangle = (x, y, [ax, ay], [bx, by], [cx, cy]) => { const s = (px, py, qx, qy) => (x - px) * (qy - py) - (y - py) * (qx - px), a = s(ax, ay, bx, by), b = s(bx, by, cx, cy), d = s(cx, cy, ax, ay); return (a >= 0 && b >= 0 && d >= 0) || (a <= 0 && b <= 0 && d <= 0); };
const draw = (f) => Array.from({ length: W * H }, (_, i) => (f(i % W, Math.floor(i / W)) ? 1 : 0));
/** A boat, and a house with a sun. */
export const PICTURES = [
  draw((x, y) => inTriangle(x, y, [21, 3], [21, 19], [8, 19]) || inTriangle(x, y, [24, 6], [24, 19], [34, 19]) || (x === 22 && y >= 2 && y < 22) || (y >= 22 && y <= 26 && x >= 7 + (y - 22) * 1.4 && x <= 36 - (y - 22) * 1.4)),
  draw((x, y) => inTriangle(x, y, [27, 4], [15, 13], [39, 13]) || (x >= 18 && x <= 36 && y >= 14 && y <= 27 && !(x >= 21 && x <= 25 && y >= 17 && y <= 21) && !(x >= 29 && x <= 33 && y >= 19)) || Math.hypot(x - 7, y - 6) < 3.6),
];
export const key = (seed) => { const R = randomFrom(`key ${seed}`); return Array.from({ length: W * H }, () => (R() < 0.5 ? 0 : 1)); };
export const xor = (a, b) => a.map((x, i) => x ^ b[i]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig); let how = 'same', seed = 1;
  const redraw = onCanvas(canvas, (c, w) => {
    const k1 = key(seed), k2 = how === 'same' ? k1 : key(seed + 1000), s1 = xor(PICTURES[0], k1), s2 = xor(PICTURES[1], k2), gap = w >= 560 ? 44 : 24, cw = Math.min(170, (w - 2 * gap) / 3), a = cw / W, ch = a * H, x0 = (w - 3 * cw - 2 * gap) / 2;
    const put = (bits, x, y, ink) => { c.fillStyle = color('panel-2'); c.fillRect(x, y, cw, ch); c.fillStyle = color(ink); bits.forEach((b, i) => { if (b) c.fillRect(x + (i % W) * a, y + Math.floor(i / W) * a, a + 0.3, a + 0.3); }); }, sign = (t, x, y) => say(c, t, x, y, { align: 'center', size: 18, weight: 600, ink: 'ink-strong' });
    ['picture', 'key', 'secret'].forEach((t, i) => say(c, t, x0 + i * (cw + gap) + cw / 2, 9, { align: 'center', size: 12.5 })); [[PICTURES[0], k1, s1], [PICTURES[1], k2, s2]].forEach((row, j) => { const y = 22 + j * (ch + 16); row.forEach((b, i) => put(b, x0 + i * (cw + gap), y, ['one', 'ink-3', 'four'][i])); sign('+', x0 + cw + gap / 2, y + ch / 2); sign('=', x0 + 2 * cw + 1.5 * gap, y + ch / 2); });
    const y = 22 + 2 * (ch + 16) + 22, m = Math.min(260, w), b = m / W, X = (w - m) / 2; say(c, 'one secret + the other secret', w / 2, y - 12, { align: 'center', size: 12.5 }); c.fillStyle = color('panel-2'); c.fillRect(X, y, m, b * H); c.fillStyle = color('three'); xor(s1, s2).forEach((v, i) => { if (v) c.fillRect(X + (i % W) * b, y + Math.floor(i / W) * b, b + 0.3, b + 0.3); });
    out.innerHTML = how === 'same' ? 'Each secret alone is pure noise. But the key drops out of the sum of both, because everything plus itself is 0. <b>What’s left is picture plus picture.</b>' : 'With a new key for each picture, the sum of both secrets is <b>noise</b> as well. It would look the same for any two other pictures.';
  }, (w) => { const gap = w >= 560 ? 44 : 24, cw = Math.min(170, (w - 2 * gap) / 3), ch = (cw / W) * H; return 22 + 2 * (ch + 16) + 22 + (Math.min(260, w) / W) * H + 4; });
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); other.addEventListener('click', () => { seed++; redraw(); });
}
