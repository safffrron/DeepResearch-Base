// Successive halving: many settings start, and after each round only the best ones go on.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const N = 81, LAST = 81;
/** Settings with an error that falls like a power of the epochs, each with its own start, end and speed, and some noise in every measurement. */
export const settings = (random) => { const g = normal(random); return Array.from({ length: N }, () => { const end = 0.1 + 0.3 * random(), start = 0.5 + 0.2 * random(), rate = 0.3 + 0.9 * random(), shake = Array.from({ length: 12 }, () => 0.02 * g()); return { at: (t) => end + (start - end) * t ** -rate, shake }; }); };
/** Runs the rounds: after `first` epochs, and then `eta` times as many each time, one in eta goes on. Returns the epochs that were trained, and when each setting was stopped. */
export function halving(S, eta, first) {
  let live = S.map((_, i) => i), t = first, cost = 0, before = 0; const stop = new Array(S.length).fill(0), rounds = [];
  for (let r = 0; ; r++) { t = Math.min(t, LAST); cost += live.length * (t - before); before = t; live.forEach((i) => { stop[i] = t; }); rounds.push({ t, live: live.length }); if (t >= LAST || live.length === 1) break; live = [...live].sort((a, b) => S[a].at(t) + S[a].shake[r % 12] - S[b].at(t) - S[b].shake[r % 12]).slice(0, Math.max(1, Math.floor(live.length / eta))); t *= eta; }
  if (live.length === 1 && before < LAST) { cost += LAST - before; stop[live[0]] = LAST; } const win = live.length === 1 ? live[0] : [...live].sort((a, b) => S[a].at(LAST) - S[b].at(LAST))[0], end = S.map((s) => s.at(LAST)), rank = end.filter((v) => v < end[win]).length + 1; return { cost, stop, rounds, win, rank, best: end.indexOf(Math.min(...end)) };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [se, sf] = fig.querySelectorAll('.slider'); let eta = 3, first = 1, S = settings(randomFrom('eighty-one settings')), ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const H = halving(S, eta, first), P = plane([34, 20, w - 48, h - 62], [0, Math.log(LAST), 0.08, 0.72]), blue = color('one'), green = color('three'); say(c, 'Error', 34, 8, { size: 11 }); axes(c, P, { xs: [1, 3, 9, 27, 81].map(Math.log), ys: [0.1, 0.3, 0.5, 0.7], fx: (v) => String(Math.round(Math.exp(v))), fy: (v) => `${num(100 * v, 0)}%` }); say(c, 'Epochs', P.box[0] + P.box[2], h - 9, { align: 'right', size: 11 });
    for (const r of H.rounds) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [P.x(Math.log(r.t)), P.box[1]], [P.x(Math.log(r.t)), P.box[1] + P.box[3]]); c.setLineDash([]); say(c, String(r.live), P.x(Math.log(r.t)) + (r.t > 60 ? -5 : 5), P.box[1] + 8, { size: 11, ink: 'ink-2', align: r.t > 60 ? 'right' : 'left' }); }
    const curve = (s, a, b, ink, wd, alpha, dash = []) => { if (b <= a) return; c.strokeStyle = ink; c.lineWidth = wd; c.globalAlpha = alpha; c.setLineDash(dash); c.beginPath(); for (let i = 0; i <= 40; i++) { const u = Math.log(a) + ((Math.log(b) - Math.log(a)) * i) / 40; c.lineTo(P.x(u), P.y(s.at(Math.exp(u)))); } c.stroke(); c.globalAlpha = 1; c.setLineDash([]); };
    inside(c, P, () => { S.forEach((s, i) => { if (i === H.win || i === H.best) return; curve(s, 1, Math.max(1.0001, H.stop[i]), H.stop[i] > H.rounds[0].t ? blue : color('ink-3'), 1.1, H.stop[i] > H.rounds[0].t ? 0.55 : 0.4); }); curve(S[H.best], 1, LAST, green, 1.5, 0.9, [4, 4]); curve(S[H.best], 1, H.stop[H.best], green, 2.75, 1); if (H.win !== H.best) curve(S[H.win], 1, LAST, blue, 3, 1); }); S.forEach((s, i) => { if (i === H.win) return; const t = H.stop[i]; c.fillStyle = i === H.best ? green : color('ink-3'); c.beginPath(); c.arc(P.x(Math.log(t)), P.y(s.at(t)), i === H.best ? 5 : 1.8, 0, 7); c.fill(); });
    c.fillStyle = H.win === H.best ? green : blue; c.beginPath(); c.arc(P.x(Math.log(LAST)) - 1, P.y(S[H.win].at(LAST)), 6, 0, 7); c.fill(); const nth = (k) => (k === 1 ? 'best' : k === 2 ? 'second best' : k === 3 ? 'third best' : `${k}${k % 10 === 1 && k !== 11 ? 'st' : k % 10 === 2 && k !== 12 ? 'nd' : k % 10 === 3 && k !== 13 ? 'rd' : 'th'} best`);
    out.innerHTML = `<b>${Math.round(H.cost).toLocaleString('en')}</b> epochs were trained, in place of ${(N * LAST).toLocaleString('en')}. The winner is the <b>${nth(H.rank)}</b> of all 81.${H.win === H.best ? '' : ` The best one was stopped after ${H.stop[H.best]} ${H.stop[H.best] === 1 ? 'epoch' : 'epochs'}.`} The numbers at the top say how many were still in the race.`;
  }, (w) => (w >= 560 ? 330 : 300));
  slider(se, (v) => { eta = v; if (ready) redraw(); }); slider(sf, (v) => { first = v; if (ready) redraw(); }, (v) => `${v} ${v === 1 ? 'epoch' : 'epochs'}`); $('.fig-controls > .button', fig).addEventListener('click', () => { S = settings(Math.random); redraw(); }); ready = true; redraw();
}
