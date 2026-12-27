// A safe with several locks: any k of n people can open it, and no k - 1 of them. One lock for each group of k - 1.

import { $, $$, color, onCanvas, picks, say, slider } from '../kit.js';

export const NAMES = ['Anna', 'Ben', 'Carla', 'David', 'Emma', 'Femi'];
/** One lock for each group of k - 1 of the n people: the ones who have no key to it. */
export function locks(n, k) { const L = []; const go = (i, g) => { if (g.length === k - 1) { L.push(g); return; } for (let j = i; j < n; j++) go(j + 1, [...g, j]); }; go(0, []); return L; }
export const hasKey = (lock, person) => !lock.includes(person);
export const shut = (L, group) => L.filter((l) => !group.some((p) => hasKey(l, p)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let n = 5, k = 3, group = new Set([0, 1]), spots = [], ready = false, redraw = () => {};
  const chosen = picks(canvas, 'A person, to come or to go', () => spots, (i) => { if (group.has(i)) group.delete(i); else group.add(i); redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const L = locks(n, k), X = 74, u = Math.min(46, (w - X - 4) / L.length), H = 34, Y = 62, G = [...group].filter((i) => i < n), closed = new Set(shut(L, G)); spots = []; say(c, 'Locks', 2, 26, { size: 12, ink: 'ink-2' });
    L.forEach((l, j) => { const x = X + (j + 0.5) * u, b = Math.min(10, u * 0.34), off = closed.has(l), y = 27; c.strokeStyle = color(off ? 'four' : 'three'); c.lineWidth = Math.max(1.5, b * 0.28); c.beginPath(); c.arc(x + (off ? 0 : b * 0.7), y - b * 0.35, b * 0.62, Math.PI, 0); c.stroke(); c.fillStyle = color(off ? 'four' : 'three'); c.beginPath(); c.roundRect(x - b, y - b * 0.35, 2 * b, b * 1.6, 2); c.fill(); if (off) { c.globalAlpha = 0.12; c.fillRect(X + j * u, 46, u, n * H + 16); c.globalAlpha = 1; } });
    for (let i = 0; i < n; i++) { const y = Y + (i + 0.5) * H, here = group.has(i); if (here) { c.fillStyle = color('one'); c.globalAlpha = 0.14; c.beginPath(); c.roundRect(0, y - H / 2 + 2, w, H - 4, 6); c.fill(); c.globalAlpha = 1; } say(c, NAMES[i], 8, y, { size: 13, weight: here ? 600 : 400, ink: here ? 'ink-strong' : 'ink-3' }); L.forEach((l, j) => { if (!hasKey(l, i)) return; const x = X + (j + 0.5) * u, b = Math.min(4.2, u * 0.17); c.strokeStyle = color(here ? 'one' : 'ink-3'); c.fillStyle = color(here ? 'one' : 'ink-3'); c.globalAlpha = here ? 1 : 0.45; c.lineWidth = Math.max(1.4, b * 0.5); c.beginPath(); c.arc(x, y - b * 1.1, b, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y - b * 0.1); c.lineTo(x, y + b * 2); c.moveTo(x, y + b * 1.9); c.lineTo(x + b * 0.9, y + b * 1.9); c.moveTo(x, y + b * 1.1); c.lineTo(x + b * 0.9, y + b * 1.1); c.stroke(); c.globalAlpha = 1; }); spots.push([0, y - H / 2 + 1, w, H - 2, i]); }
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] + 1, key[1] + 1, key[2] - 2, key[3] - 2); }
    const names = G.map((i) => NAMES[i]), who = names.length ? (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]) : 'Nobody', keys = L.filter((l) => hasKey(l, 0)).length; out.innerHTML = `${who} ${names.length > 1 ? 'are' : 'is'} here. ${closed.size ? `<b>${closed.size === 1 ? 'One lock stays' : `${closed.size} locks stay`} shut</b>${closed.size === 1 && G.length === k - 1 ? ', the one that belongs to just this group' : ''}.` : '<b>The safe opens.</b>'} There are ${L.length} locks, and everybody has ${keys} key${keys === 1 ? '' : 's'}.`;
  }, () => 62 + n * 34 + 6);
  slider(S[0], (v) => { n = v; const i = $('input', S[1]); i.max = Math.min(4, v); i.dispatchEvent(new Event('input')); if (ready) redraw(); }, (v) => String(v)); slider(S[1], (v) => { k = v; if (ready) redraw(); }, (v) => String(v)); ready = true; redraw();
}
