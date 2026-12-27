// A spy starts at A and moves on by B in each second. We go through all pairs (A, B) in growing squares, and test one of them in each second.

import { $, $$, color, line, motion, onCanvas, say, slider } from '../kit.js';
import { ticks } from '../plane.js';

/** The pair number t (from 0) on the way around (0, 0) in growing squares. */
export function pair(t) {
  if (!t) return [0, 0]; const m = Math.ceil((Math.sqrt(t + 1) - 1) / 2), k = t - (2 * m - 1) ** 2, side = Math.floor(k / (2 * m)), r = (k % (2 * m)) + 1;
  return [[m, -m + r], [m - r, m], [-m, m - r], [-m + r, -m]][side];
}
/** The first second in which one asks for the place where the spy is. It may come before the right pair, by luck. */
export function caught(A, B) { for (let t = 0; ; t++) { const [a, b] = pair(t); if (a + b * t === A + B * t) return t; } }
export const M = 6, LAST = (2 * M + 1) ** 2 - 1;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), [play, again] = $$('.fig-controls > .button', fig); let A = -3, B = -2, t = 0, clock = 0, m = { on: false, stop() {}, go() {} }, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, L = wide ? 236 : 226, X = wide ? 34 : (w - L) / 2 + 8, Y = 22, u = L / (2 * M + 1), at = ([a, b]) => [X + (a + M + 0.5) * u, Y + (M - b + 0.5) * u], end = caught(A, B), now = Math.min(t, end), got = t >= end;
    for (let a = -M; a <= M; a++) for (let b = -M; b <= M; b++) { const [x, y] = at([a, b]); c.fillStyle = color('panel-2'); c.fillRect(x - u / 2 + 1, y - u / 2 + 1, u - 2, u - 2); } for (let k = 0; k <= now; k++) { const [x, y] = at(pair(k)); c.fillStyle = color('two'); c.globalAlpha = k === now ? 1 : 0.35; c.fillRect(x - u / 2 + 1, y - u / 2 + 1, u - 2, u - 2); } c.globalAlpha = 1; c.strokeStyle = color('two'); c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k <= now; k++) c.lineTo(...at(pair(k))); c.stroke();
    const [sx, sy] = at([A, B]); c.strokeStyle = color('one'); c.lineWidth = 3; c.strokeRect(sx - u / 2, sy - u / 2, u, u); for (const v of [-6, 0, 6]) { say(c, String(v).replace('-', '−'), at([v, 0])[0], Y + L + 11, { align: 'center', size: 11 }); say(c, String(v).replace('-', '−'), X - 6, at([0, v])[1], { align: 'right', size: 11 }); } say(c, 'start A', X + L, Y + L + 25, { align: 'right', size: 11 }); say(c, 'speed B', X - (wide ? 30 : 26), 9, { size: 11 });
    const x0 = wide ? X + L + 66 : 34, y0 = wide ? Y : Y + L + 58, W = w - x0 - 10, H = wide ? L : 130, T = Math.max(12, now), top = Math.max(12, ...Array.from({ length: now + 1 }, (_, k) => { const [a, b] = pair(k); return Math.max(Math.abs(a + b * k), Math.abs(A + B * k)); })) * 1.05, px = (k) => x0 + (W * k) / T, py = (v) => y0 + H / 2 - (v / top) * (H / 2); c.lineWidth = 1; for (const v of ticks(-top, top, 4)) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); line(c, [x0, py(v)], [x0 + W, py(v)]); say(c, String(v).replace('-', '−'), x0 - 6, py(v), { align: 'right', size: 11 }); } c.strokeStyle = color('one'); c.lineWidth = 2.5; line(c, [px(0), py(A)], [px(now), py(A + B * now)]); for (let k = 0; k <= now; k++) { const [a, b] = pair(k); c.fillStyle = color('two'); c.globalAlpha = k === now ? 1 : 0.6; c.beginPath(); c.arc(px(k), py(a + b * k), k === now ? 5 : 2.5, 0, 7); c.fill(); } c.globalAlpha = 1; if (got) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.beginPath(); c.arc(px(now), py(A + B * now), 9, 0, 7); c.stroke(); } say(c, 'place', x0, y0 - 13, { size: 11 }); say(c, `second ${now}`, x0 + W, y0 + H + 11, { align: 'right', size: 11 }); let q = x0 + 46; for (const [s, k] of [['the spy', 'one'], ['you ask', 'two']]) { c.fillStyle = color(k); c.fillRect(q, y0 - 18, 10, 10); q += 15 + say(c, s, q + 15, y0 - 12.5, { size: 11.5, ink: 'ink-2' }) + 12; }
    const [a, b] = pair(now), n = (v) => String(v).replace('-', '−'); out.innerHTML = got ? `<b>Caught in second ${now}</b>, at the place ${n(A + B * now)}.${a === A && b === B ? '' : ` This was luck. The pair ${n(A)}, ${n(B)} itself would have come in second ${Array.from({ length: LAST + 1 }, (_, k) => k).find((k) => pair(k)[0] === A && pair(k)[1] === B)}.`}` : `Second ${now}: you test the pair ${n(a)}, ${n(b)} and ask for the place ${n(a + b * now)}. The spy is at ${n(A + B * now)}.`;
    play.textContent = m.on && !got ? 'Stop' : 'Go on'; play.disabled = got; again.disabled = !t;
  }, (w) => (w >= 560 ? 292 : 470));
  m = motion(canvas, (dt) => { clock += dt * 9; while (clock >= 1) { clock--; if (t < caught(A, B)) t++; else { m.stop(); clock = 0; } } redraw(); }); m.stop();
  const back = () => { t = 0; clock = 0; m.stop(); if (ready) redraw(); }, n = (v) => String(v).replace('-', '−'); slider(S[0], (v) => { A = v; back(); }, n); slider(S[1], (v) => { B = v; back(); }, n); play.addEventListener('click', () => { if (m.on) m.stop(); else m.go(); redraw(); }); again.addEventListener('click', back); ready = true; redraw();
}
