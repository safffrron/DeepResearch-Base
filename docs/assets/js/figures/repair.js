// A noisy picture of single bits, and what is left of the noise if neighbours like to agree. The posterior is sampled with Gibbs steps.

import { $, color, num, onCanvas, rgb, say, slider } from '../kit.js';

export const W = 112, H = 84;
/** A drawing with large areas and a few fine lines: a sun, hills, a boat on the water and a wire. */
export function drawing(x, y) { const u = x / W, v = y / H, far = 0.5 + 0.09 * Math.sin(7 * u + 0.6) + 0.04 * Math.sin(16 * u), near = 0.66 + 0.05 * Math.sin(6 * u + 3); if (Math.hypot((u - 0.72) * 1.33, v - 0.2) < 0.115) return 1; if (y === 9 || (x === 14 && y > 9 && v < far + 0.02)) return 1; if (v > 0.8) { const boat = Math.abs(u - 0.33) < 0.1 - (v - 0.86) * 1.2 && v > 0.86 && v < 0.91; return boat || (x === Math.round(0.33 * W) && v > 0.72) ? 1 : v > 0.94 && Math.floor(y) % 3 === 0 ? 1 : 0; } if (v > near) return 1; if (v > far + 0.06) return 0; return v > far ? 1 : 0; }
export const spoil = (bits, f, random = Math.random) => bits.map((b) => (random() < f ? 1 - b : b));
/** The probability of a 1 for every pixel, from sweeps of Gibbs sampling. The potentials are exp(J s s') for neighbours with s = ±1. */
export function gibbs(seen, w, f, J, random = Math.random, warm = 10, keep = 26) { const n = seen.length, h = n / w, s = Int8Array.from(seen, (b) => 2 * b - 1), sum = new Float32Array(n), pull = 0.5 * Math.log((1 - f) / f); for (let t = 0; t < warm + keep; t++) for (let i = 0; i < n; i++) { const x = i % w, y = (i - x) / w, near = (x ? s[i - 1] : 0) + (x < w - 1 ? s[i + 1] : 0) + (y ? s[i - w] : 0) + (y < h - 1 ? s[i + w] : 0), p = 1 / (1 + Math.exp(-2 * (J * near + pull * (2 * seen[i] - 1)))); s[i] = random() < p ? 1 : -1; if (t >= warm) sum[i] += p; } return sum.map((v) => v / keep); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'), truth = Array.from({ length: W * H }, (_, i) => drawing(i % W, Math.floor(i / W))); let f = 0.15, J = 0.7, seen = [], fixed = [], later = 0, ready = false; const solve = () => { fixed = Array.from(gibbs(seen, W, f, J), (p) => +(p > 0.5)); redraw(); }, fresh = () => { seen = spoil(truth, f); solve(); }, soon = (g) => { clearTimeout(later); later = setTimeout(g, 60); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    if (!fixed.length) return; const wide = w >= 560, pw = wide ? (w - 18) / 2 : w, ph = (pw * H) / W, a = rgb('one'); [seen, fixed].forEach((bits, k) => { const x0 = wide ? k * (pw + 18) : 0, y0 = 20 + (wide ? 0 : k * (ph + 30)), small = document.createElement('canvas'); small.width = W; small.height = H; const x = small.getContext('2d'), img = x.createImageData(W, H); bits.forEach((b, i) => { if (b) { img.data[4 * i] = a[0]; img.data[4 * i + 1] = a[1]; img.data[4 * i + 2] = a[2]; img.data[4 * i + 3] = 255; } }); x.putImageData(img, 0, 0); say(c, k ? 'What the posterior says' : 'What has arrived', x0, y0 - 12, { ink: 'ink-2', size: 13 }); c.fillStyle = color('panel-2'); c.fillRect(x0, y0, pw, ph); c.imageSmoothingEnabled = false; c.drawImage(small, x0, y0, pw, ph); c.imageSmoothingEnabled = true; });
    const wrong = (bits) => (100 * bits.filter((b, i) => b !== truth[i]).length) / truth.length; out.innerHTML = `<b>${num(wrong(seen), 1)}%</b> of the pixels have arrived wrong, and <b>${num(wrong(fixed), 1)}%</b> are wrong after the repair.`;
  }, (w) => (w >= 560 ? 20 + (((w - 18) / 2) * H) / W : 50 + (2 * w * H) / W));
  slider(A, (v) => { f = v / 100; if (ready) soon(fresh); }, (v) => `${v}%`); slider(B, (v) => { J = v / 100; if (ready) soon(solve); }, (v) => num(v / 100)); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); ready = true; fresh();
}
