// Fourteen people with two outcomes each, of which only one is seen. What a comparison says depends on who gets the treatment.

import { $, choices, clamp, color, line, num, onCanvas, say, handles } from '../kit.js';
import { bell, boxes, mean, normal } from '../chance.js';

const N = 14, HALF = 7, HI = 14, KEEP = 5000;
export const START = [[3, 4], [5, 8], [7, 9], [4, 4], [8, 12], [6, 8], [9, 10], [2, 5], [5, 7], [7, 10], [4, 5], [6, 8], [3, 6], [8, 9]];
/** Who gets the treatment: seven of the fourteen, by a coin, or more likely the busy ones, or those who gain most. */
export function choose(P, who, random = Math.random) { const m = mean(P.map((p) => p[0])), g = mean(P.map((p) => p[1] - p[0])), s = P.map(([a, b]) => normal(random) * (who === 'coin' ? 1 : 0.8) + (who === 'busy' ? (a - m) * 0.9 : who === 'gain' ? (b - a - g) * 1.6 : 0)), order = s.map((_, i) => i).sort((i, j) => s[j] - s[i]), T = new Uint8Array(P.length); for (const i of order.slice(0, HALF)) T[i] = 1; return T; }
export const difference = (P, T) => mean(P.filter((_, i) => T[i]).map((p) => p[1])) - mean(P.filter((_, i) => !T[i]).map((p) => p[0]));
/** Neyman's variance for n1 treated units out of all. */
export function neyman(P, n1 = HALF) { const n = P.length, v = (x) => { const m = mean(x); return x.reduce((s, q) => s + (q - m) ** 2, 0) / (x.length - 1); }; return v(P.map((p) => p[1])) / n1 + v(P.map((p) => p[0])) / (n - n1) - v(P.map((p) => p[1] - p[0])) / n; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many, holes] = fig.querySelectorAll('.fig-controls > .button');
  let who = 'coin', P = START.map((p) => [...p]), T = new Uint8Array(N), all = [], open = false, g = [0, 0, 1, 1]; const X = (i, k) => g[0] + ((i + 0.5) / N) * g[2] + (k ? 1 : -1) * Math.min(8, g[2] / 62), Y = (v) => g[1] + (1 - v / HI) * g[3];
  const run = (k) => { for (let i = 0; i < k; i++) { T = choose(P, who); all.push(T); } all = all.slice(-KEEP); redraw(); }, set = (i, k, y) => { P[i][k] = clamp((1 - (y - g[1]) / g[3]) * HI, 0.2, HI - 0.4); redraw(); };
  const points = P.flatMap((_, i) => [{ name: `Person ${i + 1}, the outcome that is seen`, at: () => [X(i, T[i]), Y(P[i][T[i]])], move: (_x, y) => set(i, T[i], y) }, { silent: true, at: () => (open ? [X(i, 1 - T[i]), Y(P[i][1 - T[i]])] : [-999, -999]), move: (_x, y) => set(i, 1 - T[i], y) }]);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!all.length) return; g = [8, 24, w - 16, 200]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), base = g[1] + g[3], shade = [blue, amber], seen = [0, 1].map((k) => mean(P.filter((_, i) => T[i] === k).map((p) => p[k]))), tau = mean(P.map((p) => p[1] - p[0]));
    let x = 0; for (const [text, k] of [['Documents per week without', blue], ['and with it', amber]]) { x += say(c, text, x, 9, { ink: 'ink-2', size: 13 }); c.fillStyle = k; c.beginPath(); c.arc(x + 11, 9, 4.5, 0, 7); c.fill(); x += 24; }
    c.strokeStyle = soft; c.lineWidth = 1; for (let v = 0; v <= HI; v += 2) line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); seen.forEach((m, k) => { c.strokeStyle = shade[k]; c.lineWidth = 2.5; c.globalAlpha = 0.85; line(c, [g[0], Y(m)], [g[0] + g[2], Y(m)]); c.globalAlpha = 1; });
    P.forEach((p, i) => { if (open) { c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(i, 0), Y(p[0])], [X(i, 1), Y(p[1])]); } for (const k of [0, 1]) { const is = T[i] === k, q = points[2 * i + (is ? 0 : 1)]; if (!is && !open) continue; c.beginPath(); c.arc(X(i, k), Y(p[k]), q.focused ? 8 : is ? 6 : 4.5, 0, 7); c.fillStyle = is ? shade[k] : color('panel'); c.fill(); c.strokeStyle = is ? color('panel') : shade[k]; c.lineWidth = is ? 1.5 : 1.75; c.stroke(); } });
    // the estimates of all repetitions
    const top = base + 26, foot = h - 24, LO = -2 - 1 / 14, UP = LO + 11, B = 77, U = (v) => g[0] + ((v - LO) / (UP - LO)) * g[2], est = all.map((t) => difference(P, t)), count = boxes(est, LO, UP, B), se = Math.sqrt(neyman(P)), scale = est.length * ((UP - LO) / B), high = Math.max(...count, who === 'coin' ? (scale * bell(0)) / se : 0, 4), H = (k) => foot - (k / high) * (foot - top - 16), step = g[2] / B; say(c, `The estimated effect in ${est.length.toLocaleString('en')} ${est.length === 1 ? 'experiment' : 'experiments'}`, 0, top, { ink: 'ink-2', size: 13 });
    c.fillStyle = grey; c.globalAlpha = 0.5; count.forEach((k, i) => { if (k) c.fillRect(U(LO) + i * step + 0.4, H(k), step - 0.8, foot - H(k)); }); c.globalAlpha = 1; if (who === 'coin' && est.length > 50) { c.strokeStyle = green; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 300; i++) { const v = LO + ((UP - LO) * i) / 300; c[i ? 'lineTo' : 'moveTo'](U(v), H((scale * bell((v - tau) / se)) / se)); } c.stroke(); }
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], foot], [g[0] + g[2], foot]); for (let v = -2; v <= UP; v += 2) say(c, num(v, 0), clamp(U(v), g[0] + 6, g[0] + g[2] - 4), h - 9, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [U(tau), foot], [U(tau), top + 12]); c.setLineDash([]); const now = seen[1] - seen[0]; c.fillStyle = ink; c.beginPath(); c.moveTo(U(clamp(now, LO, UP)), foot); c.lineTo(U(clamp(now, LO, UP)) - 5, foot + 9); c.lineTo(U(clamp(now, LO, UP)) + 5, foot + 9); c.fill();
    holes.textContent = open ? 'Hide the holes' : 'Show the holes'; out.innerHTML = `Seen: ${num(seen[1], 1)} with and ${num(seen[0], 1)} without, so the comparison says <b>${num(now, 1)}</b>. The true average effect is <b>${num(tau, 1)}</b>. ${est.length > 50 ? `Over all repetitions the estimates have the average ${num(mean(est), 1)}${who === 'coin' ? ` and the standard error ${num(se, 1)}` : ', and more repetitions won’t change that'}.` : ''}`;
  }, () => 410);
  handles(canvas, points); choices($('.seg', fig), who, (v) => { who = v; all = []; run(1000); }); again.addEventListener('click', () => run(1)); many.addEventListener('click', () => run(1000)); holes.addEventListener('click', () => { open = !open; redraw(); }); run(1000);
}
