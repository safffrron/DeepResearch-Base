// What people did before the experiment explains much of what they do afterwards. Subtract it, and the effect becomes visible.

import { $, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { mean, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 80, EFFECT = 0.35;
/** Two groups of N people: [before, noise, group]. */
export const people = (random = Math.random) => Array.from({ length: 2 * N }, (_, i) => [normal(random), normal(random), i % 2]);
export const after = ([x, e, t], rho) => rho * x + Math.sqrt(1 - rho * rho) * e + EFFECT * t;
/** The estimate with slope θ, and its standard error. */
export function estimate(P, rho, theta) { const y = [0, 1].map((k) => P.filter((p) => p[2] === k).map((p) => after(p, rho) - theta * p[0])), m = y.map(mean), v = y.map((q, k) => q.reduce((s, u) => s + (u - m[k]) ** 2, 0) / (q.length - 1)); return { m, est: m[1] - m[0], se: Math.sqrt(v[0] / N + v[1] / N) }; }
/** The slope of the past within the groups. */
export function best(P, rho) { let a = 0, b = 0; for (const k of [0, 1]) { const g = P.filter((p) => p[2] === k), mx = mean(g.map((p) => p[0])), my = mean(g.map((p) => after(p, rho))); for (const p of g) { a += (p[0] - mx) * (after(p, rho) - my); b += (p[0] - mx) ** 2; } } return a / b; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [memory, slope] = fig.querySelectorAll('.slider'), [fit, other] = fig.querySelectorAll('.fig-controls > .button');
  let rho = 0.7, theta = 0, P = people(randomFrom('past 336'));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), shade = [color('one'), color('two')], g = wide ? [10, 24, w * 0.46, h - 100] : [10, 24, w - 20, 200], r = wide ? [g[0] + g[2] + 34, 24, w - g[2] - 54, h - 100] : [10, g[1] + g[3] + 48, w - 20, 170], X = (x) => g[0] + ((x + 3) / 6) * g[2], Y = (y) => g[1] + ((3.3 - y) / 6.6) * g[3], V = (y) => r[1] + ((3.3 - y) / 6.6) * r[3], E = estimate(P, rho, theta);
    say(c, 'The week after, against the week before', wide ? g[0] : 0, 9, { ink: 'ink-2', size: 13 }); c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.save(); c.beginPath(); c.rect(...g); c.clip(); for (const p of P) { c.beginPath(); c.arc(X(p[0]), Y(after(p, rho)), 3.2, 0, 7); c.fillStyle = shade[p[2]]; c.globalAlpha = 0.65; c.fill(); } c.globalAlpha = 1; const mid = (E.m[0] + E.m[1]) / 2; c.strokeStyle = ink; c.lineWidth = 2; c.setLineDash([6, 5]); line(c, [X(-3), Y(mid - 3 * theta)], [X(3), Y(mid + 3 * theta)]); c.setLineDash([]); c.restore();
    say(c, theta ? 'What is left without the past' : 'The two groups as they are', wide ? r[0] : 0, r[1] - 15, { ink: 'ink-2', size: 13 }); c.strokeStyle = soft; c.strokeRect(r[0] + 0.5, r[1] + 0.5, r[2] - 1, r[3] - 1); c.save(); c.beginPath(); c.rect(...r); c.clip(); P.forEach((p, i) => { const x = r[0] + r[2] * (p[2] ? 0.72 : 0.28) + (((i * 0.618) % 1) - 0.5) * r[2] * 0.3; c.beginPath(); c.arc(x, V(after(p, rho) - theta * p[0]), 3.2, 0, 7); c.fillStyle = shade[p[2]]; c.globalAlpha = 0.55; c.fill(); }); c.globalAlpha = 1; E.m.forEach((m, k) => { c.strokeStyle = ink; c.lineWidth = 3; const x = r[0] + r[2] * (k ? 0.72 : 0.28); line(c, [x - r[2] * 0.2, V(m)], [x + r[2] * 0.2, V(m)]); }); c.restore();
    // the estimate with its interval
    const y = h - 40, U = (v) => 14 + ((v + 0.6) / 1.9) * (w - 28); c.strokeStyle = grey; c.lineWidth = 1; line(c, [14, y], [w - 14, y]); for (const v of [-0.5, 0, 0.5, 1]) say(c, num(v, 1), U(v), y + 24, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 1.5; line(c, [U(0), y - 14], [U(0), y + 10]); c.setLineDash([4, 4]); line(c, [U(EFFECT), y - 14], [U(EFFECT), y + 10]); c.setLineDash([]); c.strokeStyle = color('three'); c.lineWidth = 5; line(c, [U(E.est - 1.96 * E.se), y], [U(E.est + 1.96 * E.se), y]); c.beginPath(); c.arc(U(E.est), y, 6, 0, 7); c.fillStyle = color('three'); c.fill(); say(c, 'The estimated effect', wide ? 14 : 0, y - 24, { ink: 'ink-2', size: 13 });
    const raw = estimate(P, rho, 0), share = (E.se / raw.se) ** 2; out.innerHTML = `The estimate is <b>${num(E.est)}</b> ± ${num(1.96 * E.se)}, and the truth is ${num(EFFECT)}. ${theta ? `The variance is ${Math.round(100 * share)}% of what it was, so the test needs ${share < 1 ? `only ${Math.round(100 * share)}%` : `${num(share, 1)} times as many`} of the people.`.replace('times as many of the people', 'times as many people') : `Zero lies ${Math.abs(E.est) < 1.96 * E.se ? 'inside' : 'outside'} of this interval. Now use the past.`}`;
  }, (w) => (w >= 560 ? 370 : 520));
  const input = slider(slope, (v) => { theta = v / 100; redraw(); }, (v) => num(v / 100)); slider(memory, (v) => { rho = v / 100; redraw(); }, (v) => num(v / 100)); fit.addEventListener('click', () => { input.value = Math.round(100 * clamp(best(P, rho), 0, 1.5)); input.dispatchEvent(new Event('input')); }); other.addEventListener('click', () => { P = people(); redraw(); }); withMath(redraw);
}
