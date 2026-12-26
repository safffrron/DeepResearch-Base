// A coin from a bag in which one coin has two heads: how likely it is the special one, after every toss.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

export const coinsOf = (v) => Math.round(2 * 500 ** (v / 100));
/** How likely the coin has two heads, if one of m coins has, after some heads and tails. */
export const special = (m, heads, tails) => (tails ? 0 : 2 ** heads / (2 ** heads + m - 1));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [once, ten, other] = $$('.fig-controls > .button', fig); let m = 2, two = false, tosses = [], before = '', ready = false, redraw = () => {};
  const fresh = () => { two = Math.random() * m < 1; tosses = []; }, toss = () => { if (tosses.length < 40) tosses.push(two || Math.random() < 0.5); }; fresh();
  redraw = onCanvas(canvas, (c, w, h) => {
    const most = Math.max(12, tosses.length), P = plane([44, 24, w - 58, h - 96], [0, most, 0, 1]), beliefs = [special(m, 0, 0)]; let H = 0, T = 0; for (const t of tosses) { if (t) H++; else T++; beliefs.push(special(m, H, T)); } const step = most > 24 ? 10 : most > 14 ? 5 : 2, xs = []; for (let v = 0; v <= most; v += step) xs.push(v || 1e-9);
    axes(c, P, { xs, ys: [1e-9, 0.25, 0.5, 0.75, 1], fx: (v) => String(Math.round(v)), fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'It’s the coin with two heads', 4, 9, { size: 11 }); say(c, 'Tosses', w - 12, P.box[1] + P.box[3] + 27, { align: 'right', size: 11 });
    c.strokeStyle = color('one'); c.lineWidth = 2.75; c.lineJoin = 'round'; c.beginPath(); beliefs.forEach((p, i) => c.lineTo(P.x(i), P.y(p))); c.stroke(); beliefs.forEach((p, i) => dot(c, P.at(i, p), color(i && !tosses[i - 1] ? 'four' : 'one'), { r: i === beliefs.length - 1 ? 5.5 : 3 }));
    const s = Math.min(26, (w - 12) / Math.max(12, tosses.length)), y = h - 18; tosses.forEach((t, i) => { const x = 6 + (i + 0.5) * s; c.fillStyle = color(t ? 'two' : 'four'); c.beginPath(); c.arc(x, y, s * 0.42, 0, 7); c.fill(); if (s > 13) say(c, t ? 'H' : 'T', x, y + 0.5, { align: 'center', size: Math.min(12, s * 0.5), weight: 600, ink: 'panel' }); }); if (!tosses.length) say(c, 'Heads are amber, tails are rose.', 4, y, { size: 12 });
    const p = beliefs[beliefs.length - 1], show = (v) => (v > 0.9995 ? 'more than 99.9%' : v > 0 && v < 0.0005 ? 'less than 0.1%' : `${(100 * v).toFixed(1)}%`), full = tosses.length >= 40; out.innerHTML = `${before && !tosses.length ? `${before} ` : ''}${T ? `A tail! So it is a fair coin, for sure.` : `${H ? `${H} head${H > 1 ? 's' : ''} in a row` : 'Before the first toss'}: it has two heads with <b>${show(p)}</b>.`} The next toss is heads with ${show(p + (1 - p) / 2)}.${full ? ' That’s enough tosses for this coin.' : ''}`;
  }, (w) => (w >= 560 ? 290 : 280));
  slider($('.slider', fig), (v) => { m = coinsOf(v); if (ready) { before = ''; fresh(); redraw(); } }, (v) => coinsOf(v).toLocaleString('en-US')); once.addEventListener('click', () => { toss(); redraw(); }); ten.addEventListener('click', () => { for (let i = 0; i < 10; i++) toss(); redraw(); }); other.addEventListener('click', () => { before = `The last coin was ${two ? 'the one with two heads' : 'a fair one'}.`; fresh(); redraw(); }); ready = true; redraw();
}
