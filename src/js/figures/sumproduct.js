// Sum and product: all pairs of numbers as points, and what each of the four sentences leaves of them.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

const only = (list, key) => { const n = new Map(); for (const p of list) n.set(key(p), (n.get(key(p)) ?? 0) + 1); return new Set([...n].filter(([, k]) => k === 1).map(([v]) => v)); };
const sum = ([x, y]) => x + y, product = ([x, y]) => x * y;
/** All pairs 2 <= x <= y with a sum up to `limit`, and what is left after each of the four sentences. */
export function sentences(limit) {
  const all = []; for (let x = 2; 2 * x <= limit; x++) for (let y = x; x + y <= limit; y++) all.push([x, y]);
  const easy = only(all, product), one = all.filter((p) => !easy.has(product(p))), told = new Set(all.filter((p) => easy.has(product(p))).map(sum)), two = one.filter((p) => !told.has(sum(p))), P = only(two, product), three = two.filter((p) => P.has(product(p))), Q = only(three, sum), four = three.filter((p) => Q.has(sum(p)));
  return [all, one, two, three, four];
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let limit = 100, k = 0, L = sentences(100), ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 26, W = w - X - 12, Y = 8, H = h - Y - 34, u = W / (limit - 3), v = H / (Math.floor(limit / 2) - 1), at = ([x, y]) => [X + (x + y - 4) * u, Y + H - (x - 1) * v], s = Math.max(1.6, Math.min(u, v) - (Math.min(u, v) > 4 ? 1.4 : 0.5)), now = new Set(L[k].map(String)), before = k ? new Set(L[k - 1].map(String)) : now, last = L[k].length === 1;
    for (const p of L[0]) { const id = String(p), on = now.has(id), just = before.has(id) && !on, [x, y] = at(p); c.fillStyle = color(on ? 'one' : just ? 'four' : 'ink-3'); c.globalAlpha = on ? 0.95 : just ? 0.3 : 0.12; c.fillRect(x + (u - s) / 2, y + (v - s) / 2, s, s); } c.globalAlpha = 1;
    if (L[k].length && L[k].length < 4) for (const p of L[k]) { const [x, y] = at(p); c.fillStyle = color('two'); c.beginPath(); c.arc(x + u / 2, y + v / 2, 6, 0, 7); c.fill(); say(c, `${p[0]} and ${p[1]}`, x + 11, y - 9, { size: 13, weight: 600, ink: 'ink-strong' }); }
    for (let t = 20; t <= limit; t += limit > 60 ? 20 : 10) say(c, String(t), X + (t - 3.5) * u, Y + H + 12, { align: 'center', size: 11 }); say(c, 'Sum', X + W, Y + H + 27, { align: 'right', size: 11 }); for (let t = 10; t <= limit / 2; t += 10) say(c, String(t), X - 6, Y + H - (t - 1.5) * v, { align: 'right', size: 11 }); say(c, 'Smaller number', X + 6, Y + 5, { size: 11 });
    const S = [...new Set(L[k].map(sum))].sort((a, b) => a - b), n = L[k].length.toLocaleString('en-US'), many = L[0].length.toLocaleString('en-US'); let t = '';
    if (!k) t = `There are <b>${many}</b> pairs with a sum of at most ${limit}. Each column holds the pairs with the same sum, and this is all that Sam knows.`;
    else if (!L[k].length) t = `With this limit <b>nothing is left</b> after sentence ${[1, 2, 3, 4].find((i) => !L[i].length)}.`;
    else if (k === 1) t = `Paula doesn’t know the numbers, so their product can be split in several ways. <b>${n}</b> pairs are left.`;
    else if (k === 2) t = `Sam knew this before. So in the whole column every pair must have survived the first sentence. <b>${S.length}</b> column${S.length > 1 ? 's' : ''} with ${n} pairs are left${S.length < 13 ? `: ${S.join(', ')}` : ''}.`;
    else if (k === 3) t = `Now Paula knows them. So among the pairs that were left, the right one is the only one with its product. <b>${n}</b> are like this.`;
    else t = last ? `Now Sam knows them, too. So the column holds only one pair, and this is <b>${L[4][0][0]} and ${L[4][0][1]}</b>.` : `Now Sam knows them, too. <b>${n}</b> pairs are left.`;
    out.innerHTML = t;
  }, (w) => (w >= 560 ? 300 : 250));
  choices($('.seg', fig), '0', (v) => { k = Number(v); redraw(); }); slider($('.slider', fig), (v) => { limit = v; L = sentences(v); if (ready) redraw(); }, (v) => String(v)); ready = true; redraw();
}
