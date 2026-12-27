// Ten questions, and for each a range that shall hold the truth with 90%. Whoever is honest catches about nine.

import { $, clamp, color, grip, handles, line, onCanvas, say } from '../kit.js';

export const ASKED = [
  ['How many seconds does a day have?', 86400], ['In how many orders can ten books stand on a shelf?', 3628800], ['How many kilometres is the Moon away, on average?', 384400], ['How many primes are there below 10,000?', 1229], ['How many different hands of five cards does a deck of 52 have?', 2598960],
  ['How many kilometres does light travel in a second?', 299792], ['How many digits does the number 2¹⁰⁰⁰ have?', 302], ['How many metres high is Mount Everest?', 8849], ['How many bones does an adult have?', 206], ['How many weights does a layer have that turns 4,096 numbers into 4,096 others?', 16777216],
];
export const TOP = 10; // the scale goes from 1 to ten billion
/** How wide the range is, in powers of ten, and a penalty of 20 for each power of ten by which it misses. The smaller the better, and on average honest 90% ranges are best. */
export const points = (lo, hi, x, alpha = 0.1) => hi - lo + (2 / alpha) * (Math.max(0, lo - x) + Math.max(0, x - hi));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', power = (k) => (k < 1 ? '1' : k === 1 ? '10' : `10${String(k).split('').map((d) => SUP[d]).join('')}`), plain = (e) => { const v = 10 ** e, k = 10 ** Math.max(0, Math.floor(e) - 1); return (Math.round(v / k) * k).toLocaleString('en-US'); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), b = $('.fig-controls > .button', fig), BEGIN = [2, 8]; let k = 0, r = [...BEGIN], done = [], open = true, X = 0, W = 1, redraw = () => {}; const Y = 78, px = (e) => X + (e / TOP) * W;
  const H = ['lower', 'upper'].map((n, i) => ({ name: `The ${n} end of your range`, at: () => [px(r[i]), Y], move: (x) => { if (open && k < ASKED.length) { const v = clamp(((x - X) / W) * TOP, 0, TOP); r[i] = i ? Math.max(v, r[0]) : Math.min(v, r[1]); } redraw(); } })); handles(canvas, H);
  redraw = onCanvas(canvas, (c, w) => {
    X = 18; W = w - 36; const over = k >= ASKED.length, [ask, truth] = ASKED[Math.min(k, 9)], t = Math.log10(truth), hit = t >= r[0] && t <= r[1], caught = done.filter((d) => d[0]).length;
    ASKED.forEach((_, i) => { const u = Math.min(26, W / 10), x = X + i * u, d = done[i]; c.fillStyle = color(d ? (d[0] ? 'three' : 'four') : 'panel-2'); c.beginPath(); c.roundRect(x, 6, u - 5, 14, 4); c.fill(); if (i === k && !d) { c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.stroke(); } });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X, Y], [X + W, Y]); for (let i = 0; i <= TOP; i++) { line(c, [px(i), Y - 4], [px(i), Y + 4]); say(c, power(i), px(i), Y + 26, { align: 'center', size: 11.5 }); }
    if (!over) { c.strokeStyle = color('one'); c.globalAlpha = 0.4; c.lineWidth = 9; line(c, H[0].at(), H[1].at()); c.globalAlpha = 1; H.forEach((p) => grip(c, p.at(), color('one'), p.focused)); const near = px(r[1]) - px(r[0]) < 92, mid = (px(r[0]) + px(r[1])) / 2; const half = (t) => 5 + 3.7 * t.length; if (near) say(c, `${plain(r[0])} to ${plain(r[1])}`, clamp(mid, half(`${plain(r[0])} to ${plain(r[1])}`), w - half(`${plain(r[0])} to ${plain(r[1])}`)), Y - 26, { align: 'center', size: 13, weight: 600, ink: 'one' }); else r.forEach((e, i) => say(c, plain(e), clamp(px(e), half(plain(e)), w - half(plain(e))), Y - 26, { align: 'center', size: 13, weight: 600, ink: 'one' })); if (!open) { c.strokeStyle = color(hit ? 'three' : 'four'); c.lineWidth = 3; line(c, [px(t), Y - 15], [px(t), Y + 15]); } }
    const soFar = done.length ? ` So far ${caught} of ${done.length} ranges have caught the truth.` : ''; out.innerHTML = over ? `<b>${caught} of your 10 ranges</b> have caught the truth. ${caught >= 10 ? 'All of them! Were they wider than necessary?' : caught === 9 ? 'That’s just what 90% means.' : caught === 8 ? 'That’s close to the nine that 90% promise.' : 'Honest 90% would catch about nine. So next time, make them wider than feels right.'} On average they were ${(done.reduce((s, d) => s + d[1], 0) / 10).toFixed(1)} powers of ten wide.` : open ? `Question ${k + 1} of 10: <b>${ask}</b> Choose a range that holds the answer with 90%.${soFar}` : `${ask} It’s <b>${truth.toLocaleString('en-US')}</b>. ${hit ? 'Your range has caught it.' : 'Your range has missed it.'}${soFar}`; b.textContent = over ? 'Play again' : open ? 'Check' : k === 9 ? 'The result' : 'Next question';
  }, () => 116);
  b.addEventListener('click', () => { if (k >= ASKED.length) { k = 0; done = []; r = [...BEGIN]; open = true; } else if (open) { const t = Math.log10(ASKED[k][1]); done.push([t >= r[0] && t <= r[1], r[1] - r[0]]); open = false; } else { k++; r = [...BEGIN]; open = true; } redraw(); });
}
