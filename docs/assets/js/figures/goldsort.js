// Coins that are gold or false with one half each. Compare them in pairs, and glue equal ones together: two thirds of a weighing for each coin.

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/**
 * Sorts coins (true is gold) with a balance. Returns the rounds, each with its groups of equal coins and the results of its weighings, the groups that
 * stay without a partner, and the number of weighings. Such a group is compared with a known coin at the end.
 */
export function sortCoins(coins) {
  const rounds = [], single = []; let groups = coins.map((_, i) => [i]), count = 0, known = false;
  while (groups.length > 1) { if (groups.length % 2) single.push(groups[groups.length - 1]); const pairs = [], next = []; for (let i = 0; i + 1 < groups.length; i += 2) { const [a, b] = [groups[i], groups[i + 1]], d = Number(coins[a[0]]) - Number(coins[b[0]]); pairs.push([a, b, d]); count++; if (d) known = true; else next.push([...a, ...b]); } rounds.push({ groups, pairs }); groups = next; }
  if (groups.length) single.push(groups[0]);
  const extra = known ? single.length : Math.max(0, single.length - 1); return { rounds, single, known, extra, count: count + extra };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, fresh, many] = $$('.fig-controls > .button', fig), N = 32, g = randomFrom('gold 7'), deal = () => Array.from({ length: N }, () => g() < 0.5); let coins = deal(), R = sortCoins(coins), step = 0, tries = 0, total = 0, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, cols = wide ? 32 : 16, u = (w - 4) / cols, r = Math.min(8.5, u * 0.42), rows = N / cols, H = wide ? 46 : 38, all = R.rounds.length, shown = Math.min(step, all), sure = new Set(), last = step > all; R.rounds.slice(0, shown).forEach((k) => k.pairs.forEach(([a, b, d]) => { if (d) [...a, ...b].forEach((i) => sure.add(i)); })); if (last) coins.forEach((_, i) => sure.add(i));
    const at = (i) => [2 + ((i % cols) + 0.5) * u, 34 + Math.floor(i / cols) * H], groups = shown < all ? R.rounds[shown].groups : R.single; say(c, 'gold', 20, 10, { size: 12, ink: 'ink-2' }); c.fillStyle = color('two'); c.beginPath(); c.arc(9, 9, 6, 0, 7); c.fill(); c.fillStyle = color('ink-3'); c.beginPath(); c.arc(62, 9, 6, 0, 7); c.fill(); say(c, 'false', 73, 10, { size: 12, ink: 'ink-2' }); say(c, 'joined: equal to each other', 116, 10, { size: 11 });
    if (!last) for (const G of groups) for (let j = 1; j < G.length; j++) { const [x0, y0] = at(G[j - 1]), [x1, y1] = at(G[j]); c.strokeStyle = color('one'); c.lineWidth = 2; if (y0 === y1) { c.beginPath(); c.moveTo(x0, y0 - r); c.quadraticCurveTo((x0 + x1) / 2, y0 - r - 11, x1, y1 - r); c.stroke(); } else line(c, [x0, y0 + r], [x1, y1 - r]); }
    coins.forEach((v, i) => { const [x, y] = at(i), known = sure.has(i); c.fillStyle = color(known ? (v ? 'two' : 'ink-3') : 'panel'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (!known) { c.strokeStyle = color('one'); c.lineWidth = 1.5; c.stroke(); } });
    const y0 = 34 + rows * H + 6, W = w - 152, X = 112, done = R.rounds.slice(0, shown).reduce((s, k) => s + k.pairs.length, 0) + (last ? R.extra : 0), bars = [['this time', done / N, 'one'], ...(tries ? [[`${tries.toLocaleString('en-US')} times`, total / tries / N, 'three']] : []), ['two thirds', 2 / 3, 'panel-2'], ['best possible', Math.log(2) / Math.log(3), 'panel-2']]; say(c, 'Weighings for each coin', 2, y0, { size: 11 }); bars.forEach(([t, v, k], i) => { const y = y0 + 20 + i * 20; say(c, t, 2, y, { size: 12, ink: 'ink-2' }); c.fillStyle = color(k); c.fillRect(X, y - 6, W * v, 12); if (k === 'panel-2') { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.strokeRect(X, y - 6, W * v, 12); } say(c, num(v), X + W * v + 6, y, { size: 12, ink: 'ink-strong', weight: 600 }); }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X, y0 + 10], [X, y0 + 12 + bars.length * 20]);
    const k = shown ? R.rounds[shown - 1] : null; let t = `${N} coins, and each is gold or false with one half. First they’re compared in pairs.`; if (last) t = `The ${R.single.length === 1 ? 'group' : `${R.single.length} groups`} without a partner ${R.single.length === 1 ? 'has' : 'have'} been compared with a coin that’s known. All ${N} coins are sorted after <b>${R.count} weighings</b>.`; else if (k) { const d = k.pairs.filter((p) => p[2]).length, e = k.pairs.length - d; t = `Round ${shown}: ${k.pairs.length} weighing${k.pairs.length === 1 ? '' : 's'}. ${d ? `${d} pair${d === 1 ? ' was' : 's were'} unequal, and ${d === 1 ? 'its' : 'their'} coins are sorted.` : 'No pair was unequal.'} ${e ? `${e} pair${e === 1 ? ' was' : 's were'} equal, and from now on ${e === 1 ? 'it counts' : 'each counts'} as one coin.` : 'No pair was equal.'} So far ${done} weighings.${shown === all && !R.single.length ? ' <b>All coins are sorted.</b>' : ''}`; }
    out.innerHTML = t; next.disabled = last || (shown === all && !R.single.length);
  }, (w) => (w >= 560 ? 34 + 46 + 6 + 104 : 34 + 2 * 38 + 6 + 104));
  next.addEventListener('click', () => { step++; redraw(); }); fresh.addEventListener('click', () => { coins = deal(); R = sortCoins(coins); step = 0; redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { total += sortCoins(Array.from({ length: N }, () => g() < 0.5)).count; tries++; } redraw(); });
}
