// A row of prisoners with hats. The one at the back says the sum of all hats in front, and then everybody else can work out their own hat.
// data-colours says how many colours there are: 2 (blue is 0 and red is 1) or 10.

import { $, $$, color, line, onCanvas, picks, say } from '../kit.js';
import { randomFrom } from '../maze.js';

const mod = (a, m) => ((a % m) + m) % m, sum = (l) => l.reduce((a, b) => a + b, 0);
/** What each of them says, one after the other, for hats with the numbers 0 to m - 1. Those in `slips` say a wrong word. */
export function words(hats, m, slips = new Set()) {
  const said = [];
  hats.forEach((_, k) => { const sees = sum(hats.slice(k + 1)), own = k ? said[0] - sum(said.slice(1)) - sees : sees; said.push(mod(own + (slips.has(k) ? 1 : 0), m)); });
  return said;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, slip, end, fresh] = $$('.fig-controls > .button', fig), m = Number(fig.dataset.colours ?? 2), N = 10, g = randomFrom(`hats ${m} b`), deal = () => Array.from({ length: N }, () => Math.floor(g() * m));
  let hats = deal(), k = 0, slips = new Set(), spots = [], redraw = () => {};
  const tint = (v) => (m === 2 ? color(v ? 'four' : 'one') : `hsl(${v * 36} 58% 47%)`), name = (v) => (m === 2 ? (v ? 'red' : 'blue') : String(v)), times = (n) => (n === 0 ? 'never' : n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
  const chosen = picks(canvas, 'A hat, to change its colour', () => spots, (i) => { hats[i] = (hats[i] + 1) % m; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = w / N, W = words(hats, m, slips), r = Math.min(14, u * 0.36), top = 26, head = top + 27 + r, now = k - 1; spots = hats.map((_, i) => [i * u, top - 8, u, 34, i]);
    if (now >= 0 && now < N - 1) { const x = (now + 0.5) * u + r; c.fillStyle = color('two'); c.globalAlpha = 0.13; c.beginPath(); c.moveTo(x, head); c.lineTo(w, top - 12); c.lineTo(w, head + r + 6); c.closePath(); c.fill(); c.globalAlpha = 1; }
    say(c, 'back of the row', 2, 7, { size: 11 }); say(c, 'front', w - 2, 7, { size: 11, align: 'right' });
    hats.forEach((v, i) => {
      const x = (i + 0.5) * u, a = Math.min(17, u * 0.31), b = Math.min(24, u * 0.44); c.fillStyle = tint(v); c.beginPath(); c.roundRect(x - a, top, 2 * a, 20, [6, 6, 0, 0]); c.fill(); c.beginPath(); c.roundRect(x - b, top + 19, 2 * b, 5, 2.5); c.fill(); if (m > 2) { c.fillStyle = color('panel'); c.beginPath(); c.arc(x, top + 10, 7.5, 0, 7); c.fill(); say(c, String(v), x, top + 10.5, { align: 'center', size: 11, weight: 600, ink: 'ink-strong' }); }
      c.fillStyle = color('panel-2'); c.beginPath(); c.arc(x, head, r, 0, 7); c.fill(); c.strokeStyle = color(i === now ? 'two' : 'ink-3'); c.lineWidth = i === now ? 3 : 1; c.stroke(); say(c, String(i + 1), x, head + 0.5, { align: 'center', size: Math.min(12, u * 0.36), weight: i === now ? 600 : 400, ink: 'ink-strong' });
      if (i < k) { const y = head + r + 12, l = Math.min(25, u * 0.44), ok = W[i] === v; c.strokeStyle = tint(W[i]); c.lineWidth = 2; c.beginPath(); c.roundRect(x - l, y, 2 * l, 21, 6); c.stroke(); say(c, name(W[i]), x, y + 11, { align: 'center', size: Math.min(12.5, u * 0.36), weight: 600, ink: 'ink-strong' }); c.strokeStyle = color(ok ? 'three' : 'four'); c.lineWidth = 2.5; c.lineCap = 'round'; const q = y + 33; if (ok) { line(c, [x - 5, q], [x - 1.5, q + 4]); line(c, [x - 1.5, q + 4], [x + 5.5, q - 4]); } else { line(c, [x - 4, q - 4], [x + 4, q + 4]); line(c, [x - 4, q + 4], [x + 4, q - 4]); } c.lineCap = 'butt'; }
    });
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] + 1, key[1] + 2, key[2] - 2, key[3]); }
    if (now >= 0) { // the sum that the present speaker does
      const sees = sum(hats.slice(k)), heard = sum(W.slice(1, now)), y = h - 25, box = Math.min(150, (w - 8) / 4), cells = now ? [[`first word`, m === 2 ? `${W[0]} (${W[0] ? 'odd' : 'even'})` : W[0]], [m === 2 ? 'heard “red”' : 'heard since', `− ${heard}`], [m === 2 ? 'sees red' : 'sees', `− ${sees}`], ['own hat', `= ${String(W[0] - heard - sees).replace('-', '−')} → ${mod(W[0] - heard - sees, m)}`]] : [[m === 2 ? 'sees red' : 'sees', sees], ['word', m === 2 ? `${sees % 2 ? 'odd' : 'even'} → ${name(W[0])}` : `${sees} → ${W[0]}`]];
      cells.forEach(([t, v], i) => { say(c, t, 4 + i * box, y - 20, { size: 11 }); say(c, String(v), 4 + i * box, y, { size: Math.min(17, box * 0.2), weight: 600, ink: 'ink-strong' }); });
    }
    const right = W.slice(0, k).filter((v, i) => v === hats[i]).length, sees = sum(hats.slice(k)), heard = now > 0 ? sum(W.slice(1, now)) : 0, odd = (v) => (v % 2 ? 'odd' : 'even'); let t = '';
    if (!k) t = 'Everybody sees only the hats in front of them. Number 1 at the back begins. You can click a hat to change it.';
    else if (now === 0) t = `Number 1 sees ${m === 2 ? `${sees} red ${sees === 1 ? 'hat' : 'hats'}. That’s ${odd(sees)}` : `hats with the sum ${sees}. On a clock with ten hours this is ${sees % m}`}, so the word is <b>${slips.has(0) ? name(mod(sees, m)) : name(W[0])}</b>.${slips.has(0) ? ` But number 1 says “${name(W[0])}” by mistake.` : ''}`;
    else if (slips.has(now)) t = `Number ${k} works out “${name(mod(W[now] - 1, m))}”, but says “<b>${name(W[now])}</b>” by mistake.${k < N ? ' Look at what the next one makes of it.' : ''}`;
    else if (W[now] !== hats[now]) t = `Number ${k} has trusted the wrong word, and says the wrong colour as well. ${k < N ? 'But for all others the two mistakes cancel.' : ''}`;
    else t = `Number ${k} ${m === 2 ? `heard at first that the number of red hats is ${odd(W[0])}. Since then they’ve heard “red” ${times(heard)}, and they see ${sees} more. So their own hat is <b>${name(W[now])}</b>.` : `takes the first word, ${W[0]}, and subtracts the ${heard} heard since then and the ${sees} in front. On the clock this is <b>${W[now]}</b>, their own hat.`}`;
    out.innerHTML = `${t}${k === N ? ` In the end <b>${right} of ${N}</b> are right.` : ''}`; next.disabled = slip.disabled = end.disabled = k === N;
  }, () => 214);
  next.addEventListener('click', () => { if (k < N) k++; redraw(); }); slip.addEventListener('click', () => { if (k < N) { slips.add(k); k++; } redraw(); }); end.addEventListener('click', () => { k = N; redraw(); }); fresh.addEventListener('click', () => { hats = deal(); k = 0; slips = new Set(); redraw(); });
}
