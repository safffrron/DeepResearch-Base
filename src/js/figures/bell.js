// Any normal distribution is the standard one in other units. And how the tail falls, between its two bounds.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, tail } from '../chance.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let mu = 0.6, sd = 0.8, lim = [-0.4, 2.4], g = [8, 0, 1, 1]; const X = (x) => g[0] + ((x + 6) / 12) * g[2];
  const points = [0, 1].map((i) => ({ name: i ? 'The right limit' : 'The left limit', at: () => [X(lim[i]), g[1]], move(x) { const v = -6 + ((x - g[0]) / g[2]) * 12; lim[i] = i ? clamp(v, lim[0] + 0.05, 5.9) : clamp(v, -5.9, lim[1] - 0.05); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [8, 152, w - 16, 1]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), z = lim.map((v) => (v - mu) / sd), Z = (v) => X(v), mid = 268, tall = 66; // both densities to the same scale, so that equal areas look equal
    const hump = (base, m, s, from, to, title) => { const y = (x) => base - (bell((x - m) / s) / s / bell(0)) * tall; c.beginPath(); const p = clamp(from, -6, 6), q = clamp(to, -6, 6); c.moveTo(X(p), base); for (let i = 0; i <= 120; i++) { const x = p + ((q - p) * i) / 120; c.lineTo(X(x), y(x)); } c.lineTo(X(q), base); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 300; i++) { const x = -6 + (12 * i) / 300; c[i ? 'lineTo' : 'moveTo'](X(x), y(x)); } c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(-6), base], [X(6), base]); for (let k = -4; k <= 4; k += 2) say(c, num(k, 0), X(k), base + 14, { align: 'center' }); say(c, title, 0, base === mid ? base - tall - 16 : 10, { ink: 'ink-2', size: 13 }); };
    hump(g[1], mu, sd, lim[0], lim[1], 'Your distribution'); hump(mid, 0, 1, z[0], z[1], 'In standard units');
    c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([4, 4]); lim.forEach((v, i) => { const b = Z(clamp(z[i], -6, 6)); c.beginPath(); c.moveTo(X(v), g[1] + 24); c.bezierCurveTo(X(v), 206, b, 186, b, mid - 6); c.stroke(); }); c.setLineDash([]); lim.forEach((v, i) => { if (Math.abs(z[i]) < 6) { c.beginPath(); c.arc(Z(z[i]), mid, 4.5, 0, 7); c.fillStyle = amber; c.fill(); } }); points.forEach((p) => grip(c, p.at(), ink, p.focused));
    // the tail beyond the right limit
    const gx = 52, gy = mid + 74, gw = w - gx - 10, gh = h - gy - 26, F = (v) => gx + (v / 6) * gw, L = (p) => gy + (clamp(-Math.log10(Math.max(p, 1e-300)), 0, 10) / 10) * gh; let at = 0; for (const [text, tint, dash] of [['P(Z > z)', blue, 0], ['the two bounds', amber, 1]]) { c.strokeStyle = tint; c.lineWidth = 2; c.setLineDash(dash ? [5, 4] : []); line(c, [at, gy - 24], [at + 18, gy - 24]); c.setLineDash([]); at += say(c, text, at + 25, gy - 24, { ink: 'ink-2', size: 13 }) + 46; }
    c.lineWidth = 1; for (const e of [0, 3, 6, 9]) { c.strokeStyle = soft; line(c, [gx, L(10 ** -e)], [gx + gw, L(10 ** -e)]); math(c, e ? `10^{−${e}}` : '1', gx - 7, L(10 ** -e), { align: 'right', ink: grey, size: 12 }); } for (let k = 0; k <= 5; k++) say(c, String(k), F(k), gy + gh + 14, { align: 'center' }); math(c, 'z', gx + gw, gy + gh + 14, { align: 'right', ink: grey, size: 14 });
    c.save(); c.beginPath(); c.rect(gx, gy - 4, gw, gh + 8); c.clip(); c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash([5, 4]); for (const f of [(v) => bell(v) / v, (v) => bell(v) * (1 / v - 1 / v ** 3)]) { c.beginPath(); let on = false; for (let i = 2; i <= 200; i++) { const v = (6 * i) / 200, p = f(v); if (p <= 1e-300) continue; c[on ? 'lineTo' : 'moveTo'](F(v), L(p)); on = true; } c.stroke(); } c.setLineDash([]); c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 200; i++) c[i ? 'lineTo' : 'moveTo'](F((6 * i) / 200), L(tail((6 * i) / 200))); c.stroke(); c.restore(); if (z[1] >= 0 && z[1] <= 6) { c.beginPath(); c.arc(F(z[1]), L(tail(z[1])), 5.5, 0, 7); c.fillStyle = ink; c.fill(); }
    const inside = tail(z[0]) - tail(z[1]), out1 = tail(z[1]), one1 = 1 / out1, rare = one1 < 100 ? num(one1, one1 < 10 ? 1 : 0) : one1 < 1e6 ? Number(one1.toPrecision(3)).toLocaleString('en') : one1 < 1e12 ? `${Number((one1 / 1e6).toPrecision(3)).toLocaleString('en')} million` : 'more than a trillion';
    out.innerHTML = `The limits are ${num(z[0], 1)} and <b>${num(z[1], 1)}</b> standard deviations from the mean. Between them lie <b>${num(100 * inside, inside > 0.9995 || inside < 0.0095 ? 2 : 1)}%</b>, and beyond the right one, one case in ${rare}.`;
  }, () => 494);
  handles(canvas, points); slider(one, (v) => { mu = v / 10; redraw(); }, (v) => num(v / 10, 1)); slider(two, (v) => { sd = v / 10; redraw(); }, (v) => num(v / 10, 1)); withMath(redraw);
}
