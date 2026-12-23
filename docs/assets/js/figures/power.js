// False alarms and power: two bells for the difference of two averages, and a threshold.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, tail } from '../chance.js';

const Z = 1.959963984540054, LO = -2.4, HI = 4;
/** The chance that |D| is above c standard errors, if the mean of D is r standard errors. */
export const beyond = (c, r) => tail(c - r) + tail(c + r);
/** The power at 5% for n numbers in each group and an effect of d standard deviations. */
export const power = (n, d) => beyond(Z, d * Math.sqrt(n / 2));
/** The smallest group for a power of 80%. */
export const enough = (d) => { let a = 1, b = 1; while (power(b, d) < 0.8) b *= 2; while (b - a > 1) { const m = Math.floor((a + b) / 2); if (power(m, d) < 0.8) a = m; else b = m; } return b; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [size, group] = fig.querySelectorAll('.slider');
  let d = 0.67, n = 12, t = Z, g = [0, 0, 1, 1]; const s = () => Math.sqrt(2 / n), X = (v) => g[0] + ((v - LO) / (HI - LO)) * g[2];
  const point = { name: 'The threshold', at: () => [X(clamp(t * s(), 0, HI)), g[1] + g[3]], move(x) { t = clamp((((x - g[0]) / g[2]) * (HI - LO) + LO) / s(), 0, 6); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [10, 24, w - 20, 158]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), rose = color('four'), base = g[1] + g[3], e = s(), Y = (v) => base - v * (g[3] - 6), path = (a, b, m) => { for (let i = 0; i <= 260; i++) { const v = a + ((b - a) * i) / 260; c[i ? 'lineTo' : 'moveTo'](X(v), Y(bell((v - m) / e) / bell(0))); } }, area = (a, b, m, k, o) => { if (b <= a) return; c.beginPath(); path(a, b, m); c.lineTo(X(b), base); c.lineTo(X(a), base); c.fillStyle = k; c.globalAlpha = o; c.fill(); c.globalAlpha = 1; };
    const cut = t * e; say(c, 'The difference of the two averages, divided by σ', 0, 9, { ink: 'ink-2', size: 13 }); c.save(); c.beginPath(); c.rect(g[0], g[1] - 4, g[2], g[3] + 5); c.clip(); area(cut, HI, d, blue, 0.42); area(LO, -cut, d, blue, 0.42); area(cut, HI, 0, rose, 0.8); area(LO, -cut, 0, rose, 0.8); c.lineWidth = 2.25; c.strokeStyle = rose; c.beginPath(); path(LO, HI, 0); c.stroke(); c.strokeStyle = blue; c.beginPath(); path(LO, HI, d); c.stroke(); c.restore();
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); for (let v = -2; v <= 4; v++) say(c, num(v, 0), clamp(X(v), 8, w - 14), base + 17, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 1.75; line(c, [X(cut), base], [X(cut), g[1] + 4]); c.setLineDash([4, 4]); c.lineWidth = 1.25; if (-cut > LO) line(c, [X(-cut), base], [X(-cut), g[1] + 4]); c.setLineDash([]); grip(c, point.at(), ink, point.focused);
    // the power for every sample size, with the threshold at 5%
    const top = base + 58, foot = h - 24, L = 36, W = w - 48, U = (v) => L + ((v - 2) / 98) * W, H = (v) => foot - v * (foot - top - 6); say(c, 'Power at a level of 5%', 0, top - 12, { ink: 'ink-2', size: 13 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [L, H(v)], [L + W, H(v)]); say(c, `${100 * v}%`, L - 6, H(v), { align: 'right', size: 11 }); } c.setLineDash([6, 5]); c.strokeStyle = ink; c.lineWidth = 1.25; line(c, [L, H(0.8)], [L + W, H(0.8)]); c.setLineDash([]);
    c.strokeStyle = blue; c.lineWidth = 2.5; c.beginPath(); for (let v = 2; v <= 100; v++) c[v > 2 ? 'lineTo' : 'moveTo'](U(v), H(power(v, d))); c.stroke(); c.beginPath(); c.arc(U(n), H(power(n, d)), 5, 0, 7); c.fillStyle = ink; c.fill(); for (const v of [2, 20, 40, 60, 80, 100]) say(c, String(v), clamp(U(v), L + 4, L + W - 10), h - 9, { align: 'center' }); math(c, 'n', L + W - 4, foot - 13, { align: 'right', size: 16 });
    const need = enough(d); out.innerHTML = `False alarms: <b>${num(100 * beyond(t, 0), 1)}%</b>. Power: <b>${num(100 * beyond(t, d / e), 0)}%</b>. For a power of 80% at a level of 5% you need ${need.toLocaleString('en')} per group.`;
  }, () => 400);
  handles(canvas, [point]); slider(size, (v) => { d = v / 100; redraw(); }, (v) => num(v / 100)); slider(group, (v) => { n = v; redraw(); }); withMath(redraw);
}
