// Seeing X = x picks the cases near the line. Doing it pushes all cases there, each with its own common cause.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, still, withMath } from '../kit.js';
import { bell, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 320, NOISE = 0.45, FAR = 3.1;
/** Cases with a common cause Z of strength k: X = kZ + rest, and Y = bX + kZ + noise. */
export const cases = (random) => Array.from({ length: N }, () => [normal(random), normal(random), normal(random)]);
export const place = ([z, e, u], b, k) => { const x = k * z + Math.sqrt(1 - k * k) * e; return [x, b * x + k * z + NOISE * u]; };
/** Mean and variance of Y if x is seen, and if it is set. */
export const seen = (x, b, k) => [(b + k * k) * x, k * k * (1 - k * k) + NOISE ** 2], done = (x, b, k) => [b * x, k * k + NOISE ** 2];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [effect, cause] = fig.querySelectorAll('.slider'), Q = cases(randomFrom('seeing 1'));
  let how = 'see', b = 0, k = 0.8, x = 1.2, move = 0, g = [0, 0, 1, 1], raf = 0; const X = (v) => g[0] + ((v + FAR) / (2 * FAR)) * g[2], Y = (v) => g[1] + ((FAR - v) / (2 * FAR)) * g[3];
  const knob = { name: 'The value of X', at: () => [X(x), g[1] + g[3]], move(px) { x = clamp(((px - g[0]) / g[2]) * 2 * FAR - FAR, -2.6, 2.6); redraw(); } }, tick = () => { const goal = how === 'do' ? 1 : 0; move += clamp(goal - move, -0.045, 0.045); if (still.matches) move = goal; redraw(); raf = Math.abs(goal - move) > 1e-3 ? requestAnimationFrame(tick) : 0; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const side = w >= 560 ? 180 : 104, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), s = move * move * (3 - 2 * move), P = Q.map((q) => place(q, b, k)), A = seen(x, b, k), B = done(x, b, k); g = [10, 10, w - side - 24, h - 44];
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.strokeStyle = grey; line(c, [X(0), g[1]], [X(0), g[1] + g[3]]); line(c, [g[0], Y(0)], [g[0] + g[2], Y(0)]); if (s < 0.999) { c.fillStyle = amber; c.globalAlpha = 0.13 * (1 - s); c.fillRect(X(x - 0.25), g[1], X(x + 0.25) - X(x - 0.25), g[3]); c.globalAlpha = 1; } c.strokeStyle = ink; c.lineWidth = 2; line(c, [X(x), g[1]], [X(x), g[1] + g[3]]);
    c.save(); c.beginPath(); c.rect(...g); c.clip(); P.forEach(([u, v]) => { const near = Math.abs(u - x) < 0.25, q = u + s * (x - u), r = v + s * b * (x - u); c.beginPath(); c.arc(X(q), Y(r), near ? 3.4 : 2.6, 0, 7); c.fillStyle = near && s < 0.5 ? amber : blue; c.globalAlpha = near ? 0.95 : 0.28 + 0.25 * s; c.fill(); }); c.globalAlpha = 1; c.restore(); grip(c, knob.at(), ink, knob.focused); math(c, 'X', g[0] + g[2] - 8, g[1] + g[3] - 14, { align: 'right', size: 16, ink: grey }); math(c, 'Y', g[0] + 9, g[1] + 14, { size: 16, ink: grey });
    // the outcome in both cases, on the same axis
    const r0 = w - side, high = 1.02, curve = ([m, v], ink2, on) => { const sd = Math.sqrt(v); c.beginPath(); c.moveTo(r0, Y(-FAR)); for (let i = 0; i <= 200; i++) { const y = -FAR + (2 * FAR * i) / 200; c.lineTo(r0 + ((bell((y - m) / sd) / sd) / high) * (side - 6), Y(y)); } c.lineTo(r0, Y(FAR)); c.fillStyle = ink2; c.globalAlpha = on ? 0.3 : 0.08; c.fill(); c.globalAlpha = 1; c.strokeStyle = ink2; c.lineWidth = on ? 2.75 : 1.5; c.stroke(); c.lineWidth = 2; line(c, [r0, Y(m)], [r0 + ((bell(0) / sd) / high) * (side - 6), Y(m)]); }; c.strokeStyle = grey; c.lineWidth = 1; line(c, [r0, g[1]], [r0, g[1] + g[3]]); curve(B, blue, how === 'do'); curve(A, amber, how === 'see'); say(c, 'seen', r0 + 6, h - 24, { size: 13 }); const t = say(c, 'done', w - 4, h - 24, { size: 13, align: 'right' }); c.fillStyle = amber; c.fillRect(r0 + 6, h - 14, 26, 3); c.fillStyle = blue; c.fillRect(w - 4 - t, h - 14, t, 3);
    const D = Math.abs(A[0] - B[0]); out.innerHTML = `If you see <i>X</i> = ${num(x, 1)}, <i>Y</i> is <b>${num(A[0])}</b> on average. If you set it, <i>Y</i> is <b>${num(B[0])}</b>. ${D < 0.005 ? (k ? 'Here the two agree.' : 'Without a common cause, the two are the same.') : `The slope that you see is ${num(b + k * k)}, and the effect of <i>X</i> is ${num(b)}.`}`;
  }, (w) => (w >= 560 ? 360 : 310));
  handles(canvas, [knob]); choices($('.seg', fig), how, (v) => { how = v; if (!raf) raf = requestAnimationFrame(tick); }); slider(effect, (v) => { b = v / 100; redraw(); }, (v) => num(v / 100)); slider(cause, (v) => { k = v / 100; redraw(); }, (v) => num(v / 100)); withMath(redraw);
}
