// Two colours spread through the friendships of a karate club.

import { $, choices, color, line, num, onCanvas, rgb, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { FRIENDS, LEADERS, PLACE, SIDE } from '../club.js';

export const ROUNDS = 40, KEEP = 0.15; const N = SIDE.length, near = Array.from({ length: N }, (_, i) => [i, ...FRIENDS.filter((e) => e.includes(i)).map(([a, b]) => (a === i ? b : a))]);
/** One round: everybody takes the mean over the neighbours and themselves. */
export const ask = (f) => near.map((l) => l.reduce((s, j) => s + f[j], 0) / l.length);
/** The values after 0, 1, ..., 40 rounds. The leaders begin with -1 and 1. With `keep`, a part of the start is added again in each round. */
export const spread = (keep) => { const start = Array.from({ length: N }, (_, i) => (i === LEADERS[0] ? -1 : i === LEADERS[1] ? 1 : 0)), out = [start]; for (let k = 0; k < ROUNDS; k++) { const f = ask(out[k]); out.push(keep ? f.map((v, i) => (1 - KEEP) * v + KEEP * start[i]) : f); } return out; };
export const fits = (f) => f.map((v, i) => Math.abs(v) > 1e-12 && v > 0 === (SIDE[i] === 1));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), ALL = { plain: spread(false), keep: spread(true) }; let rule = 'plain', k = 0, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.62 : w, H = wide ? h : 270, f = ALL[rule][k], good = fits(f), at = (i) => [20 + ((PLACE[i][0] + 1) / 2) * (W - 40), 18 + ((1 - PLACE[i][1]) / 2) * (H - 36)], blue = rgb('one'), amber = rgb('two'), grey = rgb('panel-2'), mix = (v) => { const t = Math.min(1, Math.abs(v) / 0.22), to = v < 0 ? blue : amber; return `rgb(${grey.map((g, q) => Math.round(g + (to[q] - g) * t)).join()})`; }; c.strokeStyle = color('ink-3'); c.globalAlpha = 0.45; c.lineWidth = 1; for (const [a, b] of FRIENDS) line(c, at(a), at(b)); c.globalAlpha = 1;
    for (let i = 0; i < N; i++) { const q = at(i), lead = LEADERS.includes(i), r = lead ? 13 : wide ? 9 : 7.5; c.fillStyle = mix(f[i]); c.beginPath(); c.arc(...q, r, 0, 7); c.fill(); const wrong = !good[i] && Math.abs(f[i]) > 1e-12; c.strokeStyle = wrong ? color('four') : color('ink-2'); c.lineWidth = wrong ? 3 : 1; c.stroke(); if (lead) say(c, i ? 'B' : 'A', q[0], q[1] + 0.5, { align: 'center', size: 13, weight: 600, ink: 'panel' }); }
    const box = wide ? [W + 44, 28, w - W - 56, h - 70] : [32, H + 34, w - 44, h - H - 74], P = plane(box, [0, ROUNDS, 0, 35]); say(c, 'Members on the right side', box[0] - 24, box[1] - 14, { size: 11 }); for (const v of [0, 17, 34]) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [box[0], P.y(v)], [box[0] + box[2], P.y(v)]); say(c, String(v), box[0] - 6, P.y(v), { align: 'right', size: 11 }); } for (const v of [0, 10, 20, 30, 40]) say(c, String(v), P.x(v), box[1] + box[3] + 13, { align: 'center', size: 11 }); say(c, 'Rounds', box[0] + box[2], box[1] + box[3] + 28, { align: 'right', size: 11 }); const count = ALL[rule].map((l) => fits(l).filter(Boolean).length); c.strokeStyle = color('three'); c.lineWidth = 2.5; c.beginPath(); count.forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); c.fillStyle = color('three'); c.beginPath(); c.arc(P.x(k), P.y(count[k]), 6, 0, 7); c.fill();
    const wideness = Math.max(...f) - Math.min(...f), none = f.filter((v) => Math.abs(v) < 1e-12).length; out.innerHTML = `After ${k} ${k === 1 ? 'round' : 'rounds'}, <b>${count[k]} of 34</b> members have the colour of the club that they joined later${none ? `, and ${none} have no colour yet` : ''}. The values reach from ${num(Math.min(...f), 2)} to ${num(Math.max(...f), 2)}, over a width of <b>${num(wideness, wideness < 0.1 ? 3 : 2)}</b>.${rule === 'plain' && k >= 30 ? ' Everybody says nearly the same.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 440));
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); choices($('.seg', fig), rule, (v) => { rule = v; redraw(); }); ready = true; redraw();
}
