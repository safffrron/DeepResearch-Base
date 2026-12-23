// Two densities with the same moments. The wave that tells them apart adds as much to every moment as it takes away.

import { $, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell } from '../chance.js';

/** The density of exp(Z), changed by a wave of height a. */
export const twin = (x, a) => (x <= 0 ? 0 : (bell(Math.log(x)) / x) * (1 + a * Math.sin(2 * Math.PI * Math.log(x))));
/** What the wave adds to the k-th moment at z = log x, as a part of the whole moment exp(k²/2). */
export const extra = (z, k, a) => a * bell(z - k) * Math.sin(2 * Math.PI * z);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [wave, moment] = [...fig.querySelectorAll('.slider')];
  let a = 0.8, k = 2;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), rose = color('four'), L = 10, W = w - 20, split = Math.round(h * 0.52), base = split - 26, N = 900, X = (x) => L + (x / 6) * W, top = 1.24, Y = (v) => base - (v / top) * (base - 26), curve = (f, x0, x1, px, py) => { c.beginPath(); for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; c[i ? 'lineTo' : 'moveTo'](px(x), py(f(x))); } };
    say(c, 'Two densities', 0, 9, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [L, base], [L + W, base]); for (let x = 0; x <= 6; x++) say(c, String(x), clamp(X(x), L + 3, L + W - 3), base + 14, { align: 'center' });
    curve((x) => twin(x, 0), 0, 6, X, Y); c.lineTo(X(6), base); c.lineTo(X(0), base); c.fillStyle = blue; c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 1; c.lineJoin = 'round'; curve((x) => twin(x, 0), 0, 6, X, Y); c.strokeStyle = blue; c.lineWidth = 2.25; c.stroke(); curve((x) => twin(x, a), 0, 6, X, Y); c.strokeStyle = amber; c.stroke();
    // the part of the moment that the wave is responsible for
    const Z = (z) => L + ((z + 3.2) / 11.4) * W, mid = (split + h) / 2 + 8, tall = (h - split) / 2 - 26, V = (v) => mid - (v / 0.42) * tall; math(c, 'k', say(c, 'What the wave adds to the moment number', 0, split + 14, { ink: 'ink-2', size: 13 }) + 6, split + 13, { size: 15 });
    for (const up of [true, false]) { c.save(); c.beginPath(); c.rect(L, up ? split + 24 : mid, W, up ? mid - split - 24 : h - mid); c.clip(); curve((z) => extra(z, k, a), -3.2, 8.2, Z, V); c.lineTo(Z(8.2), mid); c.lineTo(Z(-3.2), mid); c.closePath(); c.fillStyle = up ? amber : rose; c.globalAlpha = 0.7; c.fill(); c.restore(); } c.globalAlpha = 1;
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [L, mid], [L + W, mid]); c.setLineDash([5, 4]); c.strokeStyle = ink; c.lineWidth = 1.25; for (const q of [a, -a]) { curve((z) => q * bell(z - k), -3.2, 8.2, Z, V); c.stroke(); } c.setLineDash([]); c.strokeStyle = soft; for (let z = -3; z <= 8; z++) say(c, num(z, 0), Z(z), h - 9, { align: 'center' });
    let plus = 0; for (let i = 0; i < 6000; i++) plus += Math.max(0, extra(k - 6 + (12 * (i + 0.5)) / 6000, k, a)) * (12 / 6000); const value = Math.exp((k * k) / 2);
    out.innerHTML = `The moment number ${k} is <b>${value < 1000 ? num(value, 2) : Math.round(value).toLocaleString('en')}</b> for both densities. The wave adds ${num(100 * plus, 1)}% above the axis and takes away ${num(100 * plus, 1)}% below it.`;
  }, (w) => (w >= 560 ? 400 : 380));
  slider(wave, (v) => { a = v / 100; redraw(); }, (v) => num(v / 100)); slider(moment, (v) => { k = v; redraw(); }); withMath(redraw);
}
