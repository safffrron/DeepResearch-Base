// Gradient descent on a quadratic, f = (μx² + Ly²)/2 with L = 1. Every direction has its own factor 1 - ηλ, and the
// path is made of nothing else.

import { $, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';

const STEPS = 60;
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let eta = 1.76, kappa = 12, p = [-2.5, 0.85], o = [0, 0], u = 100, plane = [0, 0, 1, 1];
  const px = (x, y) => [o[0] + x * u, o[1] - y * u];
  const point = { name: 'Where the path starts', at: () => px(...p), move(x, y) { p = [clamp((x - o[0]) / u, -plane[2] / 2 / u + 0.08, plane[2] / 2 / u - 0.08), clamp((o[1] - y) / u, -plane[3] / 2 / u + 0.08, plane[3] / 2 / u - 0.08)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.6 : w, ph = wide ? h : w * 0.62; plane = [0, 0, pw, ph]; u = pw / 6; o = [pw / 2, ph / 2];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), rose = color('four'), mu = 1 / kappa, a = 1 - eta * mu, b = 1 - eta, line = (m, n) => { c.beginPath(); c.moveTo(...m); c.lineTo(...n); c.stroke(); };
    c.save(); c.beginPath(); c.rect(...plane); c.clip(); c.fillStyle = soft; c.globalAlpha = 0.3; c.fillRect(...plane); c.globalAlpha = 0.6; c.strokeStyle = blue; c.lineWidth = 1;
    for (let k = 1; k < 26; k++) { const r = 0.2 * k; c.beginPath(); c.ellipse(...o, r * Math.sqrt(kappa) * u, r * u, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    const path = Array.from({ length: STEPS + 1 }, (_, t) => [p[0] * a ** t, p[1] * b ** t]), loss = path.map(([x, y]) => (mu * x * x + y * y) / 2);
    c.strokeStyle = amber; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); path.forEach((q, t) => c[t ? 'lineTo' : 'moveTo'](...px(...q.map((v) => clamp(v, -30, 30))))); c.stroke(); path.forEach((q, t) => { if (!t || Math.abs(q[1]) > 30) return; c.beginPath(); c.arc(...px(...q), Math.max(1.6, 3.4 - t / 14), 0, 7); c.fillStyle = amber; c.fill(); }); c.restore();
    c.beginPath(); c.arc(...o, 4, 0, 7); c.fillStyle = ink; c.fill(); grip(c, point.at(), ink, point.focused);
    // the factor of each direction
    const gx = wide ? pw + 46 : 34, gw = wide ? w - pw - 58 : w / 2 - 50, top = wide ? 36 : ph + 40, gh = wide ? (h - 128) / 2 : h - ph - 84, title = (t, x, y) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); }, small = (t, x, y, align) => { c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); };
    const fy = (v) => top + ((1.25 - v) / 2.5) * gh, fx = (l) => gx + l * gw; title(wide ? 'Factor per step' : 'Factor', gx - 26, top - 14); c.lineWidth = 1; for (const v of [1, 0, -1]) { c.strokeStyle = v ? soft : grey; line([gx, fy(v)], [gx + gw, fy(v)]); small(num(v, 0), gx - 7, fy(v), 'right'); }
    c.strokeStyle = blue; c.lineWidth = 2; line([fx(0), fy(1)], [fx(1), fy(1 - eta)]); small('flat', fx(mu), top + gh + 13, 'center'); if (mu < 0.7) small('steep', fx(1) + 2, top + gh + 13, 'right');
    for (const [l, v, tint] of [[mu, a, green], [1, b, Math.abs(b) >= 1 ? rose : amber]]) { c.beginPath(); c.arc(fx(l), fy(v), 5, 0, 7); c.fillStyle = tint; c.fill(); }
    // the loss
    const lx = wide ? gx : w / 2 + 28, ly = wide ? top + gh + 62 : top, lw = wide ? gw : w / 2 - 40, low = -8, high = Math.max(1, Math.ceil(Math.log10(Math.max(...loss.map((v) => Math.min(v, 1e4))))) ), y = (v) => ly + ((high - clamp(Math.log10(Math.max(v, 1e-30)), low, high)) / (high - low)) * gh;
    title('Loss', lx - 26, ly - 14); c.lineWidth = 1; for (let e = high; e >= low; e -= 3) { c.strokeStyle = soft; line([lx, y(10 ** e)], [lx + lw, y(10 ** e)]); math(c, `10^{${num(e, 0)}}`, lx - 6, y(10 ** e), { align: 'right', ink: grey, size: 11.5 }); }
    c.strokeStyle = amber; c.lineWidth = 2; c.beginPath(); loss.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](lx + (t / STEPS) * lw, y(v))); c.stroke(); small('0', lx, ly + gh + 13, 'center'); small(`${STEPS} steps`, lx + lw, ly + gh + 13, 'right');
    const worst = Math.max(Math.abs(a), Math.abs(b)), best = 2 / (1 + mu);
    out.innerHTML = Math.abs(b) > 1.0005 ? `The steep direction is multiplied by <b>${num(b)}</b> in each step, so it grows. The step is larger than 2/<i>L</i>.` : Math.abs(b) > 0.9995 ? 'The steep direction only changes its sign. This is exactly the step 2/<i>L</i>.' : `Each step multiplies the steep direction by <b>${num(b)}</b> and the flat one by <b>${num(a, 3)}</b>. ${Math.abs(eta - best) < 0.012 ? '<b>This is the best step for this valley.</b>' : `The ${Math.abs(a) > Math.abs(b) ? 'flat' : 'steep'} one decides.`} One more digit takes about ${Math.ceil(Math.log(10) / -Math.log(worst))} steps.`;
  }, (w) => (w >= 560 ? 330 : w * 0.62 + 210));

  handles(canvas, [point]);
  slider(one, (v) => { eta = v / 50; redraw(); }, (v) => `${num(v / 50)}/L`); slider(two, (v) => { kappa = 10 ** (v / 50); redraw(); }, (v) => num(10 ** (v / 50), 10 ** (v / 50) < 9.95 ? 1 : 0)); withMath(redraw);
}
