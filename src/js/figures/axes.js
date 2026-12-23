// A valley with κ = 100 that can be turned. Gradient descent doesn't notice. RMSProp and Adam treat each coordinate by
// itself, and that only helps as long as the valley lies along the axes.

import { $, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';

const STEPS = 200, SHOWN = 200, FLAT = 0.01;
export const RULES = {
  gd: () => (x, g) => x.map((v, i) => v - 1.9 * g[i]),
  rms: () => { const s = [0, 0]; let t = 0; return (x, g) => { t++; return x.map((v, i) => { s[i] = 0.99 * s[i] + 0.01 * g[i] * g[i]; return v - (0.05 * g[i]) / (Math.sqrt(s[i] / (1 - 0.99 ** t)) + 1e-8); }); }; },
  adam: () => { const m = [0, 0], s = [0, 0]; let t = 0; return (x, g) => { t++; return x.map((v, i) => { m[i] = 0.9 * m[i] + 0.1 * g[i]; s[i] = 0.99 * s[i] + 0.01 * g[i] * g[i]; return v - (0.1 * m[i]) / (1 - 0.9 ** t) / (Math.sqrt(s[i] / (1 - 0.99 ** t)) + 1e-8); }); }; },
};
/** The path in the plane, for a valley turned by `angle` and a start given in the valley's own directions. */
export function run(rule, angle, start) { const k = Math.cos(angle), s = Math.sin(angle), out = ([a, b]) => [k * a - s * b, s * a + k * b], back = ([x, y]) => [k * x + s * y, -s * x + k * y], step = RULES[rule](); let x = out(start); const path = [x]; for (let t = 0; t < STEPS; t++) { const [a, b] = back(x); x = step(x, out([FLAT * a, b])); path.push(x); } return { path, loss: path.map((q) => { const [a, b] = back(q); return (FLAT * a * a + b * b) / 2; }) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let angle = 0, p = [-2.4, 0.9], o = [0, 0], u = 80, size = [1, 1]; const px = ([x, y]) => [o[0] + x * u, o[1] - y * u], turn = ([a, b]) => [Math.cos(angle) * a - Math.sin(angle) * b, Math.sin(angle) * a + Math.cos(angle) * b];
  const point = { name: 'Where all three start', at: () => px(turn(p)), move(x, y) { const q = [clamp((x - o[0]) / u, -size[0] / 2 / u + 0.1, size[0] / 2 / u - 0.1), clamp((o[1] - y) / u, -size[1] / 2 / u + 0.1, size[1] / 2 / u - 0.1)]; p = [Math.cos(angle) * q[0] + Math.sin(angle) * q[1], -Math.sin(angle) * q[0] + Math.cos(angle) * q[1]]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.54 : w, ph = wide ? h : w * 0.8; size = [pw, ph]; u = pw / 6; o = [pw / 2, ph / 2];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, runs = [['Gradient descent', run('gd', angle, p), grey], ['RMSProp', run('rms', angle, p), color('three')], ['Adam', run('adam', angle, p), color('two')]];
    c.save(); c.beginPath(); c.rect(0, 0, pw, ph); c.clip(); c.fillStyle = soft; c.globalAlpha = 0.3; c.fillRect(0, 0, pw, ph); c.globalAlpha = 0.5; c.strokeStyle = blue; c.lineWidth = 1; for (let k = 1; k < 18; k++) { c.beginPath(); c.ellipse(...o, 2.2 * k * u, 0.22 * k * u, -angle, 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (const [, { path }, tint] of runs) { c.strokeStyle = c.fillStyle = tint; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); path.slice(0, SHOWN + 1).forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...px(q))); c.stroke(); path.slice(1, SHOWN).forEach((q, i) => { if (i % 2) return; c.beginPath(); c.arc(...px(q), 2.2, 0, 7); c.fill(); }); }
    c.restore(); c.beginPath(); c.arc(...o, 4.5, 0, 7); c.fillStyle = ink; c.fill(); grip(c, point.at(), ink, point.focused);
    const gx = (wide ? pw : 0) + 50, gy = wide ? 42 : ph + 42, gw = w - gx - 12, gh = h - gy - 28, low = -10, high = 0.4, X = (t) => gx + (t / STEPS) * gw, Y = (v) => gy + ((high - clamp(Math.log10(Math.max(v, 1e-30)), low, high)) / (high - low)) * gh;
    let from = gx - 38; c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const [text, , tint] of runs) { c.fillStyle = tint; c.beginPath(); c.arc(from + 4, gy - 24, 4, 0, 7); c.fill(); c.fillStyle = color('ink-2'); c.fillText(text, from + 13, gy - 20); from += c.measureText(text).width + 28; }
    c.lineWidth = 1; for (const e of [0, -2, -4, -6, -8, -10]) { c.strokeStyle = soft; line([gx, Y(10 ** e)], [gx + gw, Y(10 ** e)]); math(c, e ? `10^{${num(e, 0)}}` : '1', gx - 8, Y(10 ** e), { align: 'right', ink: grey, size: 12 }); } c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('0', gx - 3, gy + gh + 15); c.textAlign = 'right'; c.fillText(`${STEPS} steps`, gx + gw, gy + gh + 15);
    for (const [, { loss }, tint] of runs) { c.strokeStyle = tint; c.lineWidth = 2; c.beginPath(); loss.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke(); }
    const show = (v) => { if (v < 1e-14) return 'almost nothing'; const e = Math.floor(Math.log10(v)); return v > 0.0095 ? num(v, 3) : `${num(v / 10 ** e, 1)} · 10<sup>${num(e, 0)}</sup>`; }, after = 100;
    out.innerHTML = `The loss after ${after} steps: <b>${show(runs[0][1].loss[after])}</b> for gradient descent, <b>${show(runs[1][1].loss[after])}</b> for RMSProp, and <b>${show(runs[2][1].loss[after])}</b> for Adam.`;
  }, (w) => (w >= 560 ? 356 : w * 0.8 + 232));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { angle = (v * Math.PI) / 180; redraw(); }, (v) => `${v}°`); withMath(redraw);
}
