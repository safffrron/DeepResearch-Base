// Several programs and one core. Who is next? The bars show who runs when, and what counts is the mean time until a program is done.

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Who runs when: a list of [program, from, to]. All are there from the beginning, and each change to another program costs `price` beats. */
export function plan(jobs, rule, slice = 1, price = 0) {
  const out = []; let t = 0, last = -1; const run = (i, n) => { if (last >= 0 && last !== i) t += price; out.push([i, t, t + n]); t += n; last = i; };
  if (rule !== 'slices') { const order = jobs.map((_, i) => i); if (rule === 'short') order.sort((a, b) => jobs[a] - jobs[b]); order.forEach((i) => run(i, jobs[i])); return out; }
  const left = [...jobs], row = jobs.map((_, i) => i); while (row.length) { const i = row.shift(), n = Math.min(slice, left[i]); run(i, n); left[i] -= n; if (left[i] > 1e-9) row.push(i); } return out;
}
/** When each program is done. */
export const done = (jobs, P) => jobs.map((_, i) => Math.max(...P.filter((b) => b[0] === i).map((b) => b[2])));
export const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
/** The mean with slices that are as thin as one likes and cost nothing. */
export const thin = (jobs) => { const s = [...jobs].sort((a, b) => a - b), n = s.length; return s.reduce((t, p, i) => t + (2 * (n - i) - 1) * p, 0) / n; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), other = $('.fig-controls > .button', fig); let jobs = [7, 2, 4, 1], rule = 'first', slice = 1, price = 0, seed = 0, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const P = plan(jobs, rule, slice, price), D = done(jobs, P), all = jobs.reduce((a, b) => a + b, 0), most = Math.max(all, P[P.length - 1][2]) + 0.5, lw = 78, a = (w - lw - 34) / most, r = 36, inks = ['one', 'two', 'three', 'four'], y0 = 22;
    for (let t = 0; t <= most; t += most > 30 ? 5 : 2) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [lw + t * a, y0 - 4], [lw + t * a, y0 + 4 * r - 6]); say(c, t, lw + t * a, 8, { align: 'center', size: 11 }); }
    jobs.forEach((p, i) => { const y = y0 + i * r; say(c, `${'ABCD'[i]}, ${p} beat${p > 1 ? 's' : ''}`, 0, y + 13, { size: 13, weight: 600, ink: 'ink-strong' }); c.fillStyle = color('panel-2'); c.fillRect(lw, y, D[i] * a, 26); });
    P.forEach(([i, s, e]) => { c.fillStyle = color(inks[i]); c.globalAlpha = 0.9; c.fillRect(lw + s * a, y0 + i * r, Math.max(1, (e - s) * a - 1), 26); }); c.globalAlpha = 1; D.forEach((d, i) => say(c, d % 1 ? d.toFixed(1) : d, lw + d * a + 5, y0 + i * r + 13, { size: 12.5, weight: 600, ink: 'ink-strong' }));
    const m = mean(D), b = mean(done(jobs, plan(jobs, 'short'))); out.innerHTML = `A program is done after <b>${m.toFixed(2)} beats</b> on average. ${rule === 'short' ? 'No order is better.' : `The best order needs ${b.toFixed(2)}.`}${rule === 'slices' ? ` ${price ? `Changes take ${(P[P.length - 1][2] - all).toFixed(1)} beats in all.` : `With thinner and thinner slices it would be ${thin(jobs).toFixed(2)}, less than twice as much as the best.`}` : ''}`;
  }, () => 22 + 4 * 36);
  const show = () => { S.forEach((s) => { s.hidden = rule !== 'slices'; }); }; choices($('.seg', fig), rule, (v) => { rule = v; show(); redraw(); }); slider(S[0], (v) => { slice = v; if (ready) redraw(); }); slider(S[1], (v) => { price = v / 10; if (ready) redraw(); }, (v) => (v / 10).toFixed(1));
  other.addEventListener('click', () => { const R = randomFrom(`slices ${++seed}`); jobs = jobs.map(() => 1 + Math.floor(R() * 8)); redraw(); }); show(); ready = true; redraw();
}
