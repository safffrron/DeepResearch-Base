// The words of a book in a tree of letters. All words with the same beginning share a way, and hang on the same branch.

import { ALICE } from '../alice.js';
import { $, $$, color, line, onCanvas, picks, say } from '../kit.js';

/** A node is { kids, words, uses, ends }: its branches, how many different words lie below it, how often they occur, and how often the word that ends here does. */
export function plant(list) { const make = () => ({ kids: new Map(), words: 0, uses: 0, ends: 0 }), root = make(), C = new Map(); for (const w of list) C.set(w, (C.get(w) ?? 0) + 1); for (const [w, n] of C) { let t = root; t.words++; t.uses += n; for (const ch of w) { if (!t.kids.has(ch)) t.kids.set(ch, make()); t = t.kids.get(ch); t.words++; t.uses += n; } t.ends = n; } return root; }
export function down(root, start) { let t = root; for (const ch of start) { t = t.kids.get(ch); if (!t) return null; } return t; }
/** The most frequent words with this beginning. */
export function finish(root, start, most = 4) { const out = [], go = (t, w) => { if (t.ends) out.push([w, t.ends]); for (const [ch, s] of t.kids) go(s, w + ch); }, t = down(root, start); if (t) go(t, start); return out.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, most); }
export const nodes = (t) => 1 + [...t.kids.values()].reduce((s, k) => s + nodes(k), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [back, begin] = $$('.fig-controls > .button', fig), LIST = ALICE.match(/[a-z]+/g), root = plant(LIST), size = nodes(root), ROWS = 9; let start = 'tho', spots = [], redraw = () => {};
  const key = picks(canvas, 'The next letter', () => spots, (v) => { start = v; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w) => {
    const many = w >= 560 ? 9 : 6, a = w / many, b = 30, first = Math.max(0, start.length + 1 - many), Y = (i) => 6 + (i + 0.5) * b; spots = []; let from = null;
    for (let col = first; col <= start.length; col++) {
      const pre = start.slice(0, col), t = down(root, pre), all = [...t.kids].sort((p, q) => q[1].uses - p[1].uses), here = start[col]; let L = all.slice(0, ROWS); if (here && !L.some((k) => k[0] === here)) L = [...L.slice(0, ROWS - 1), [here, t.kids.get(here)]]; const x = (col - first) * a, most = Math.max(1, ...L.map((k) => k[1].uses)); let goes = null;
      L.forEach(([ch, s], i) => { if (from) { c.strokeStyle = color(ch === here ? 'one' : 'ink-3'); c.globalAlpha = ch === here ? 1 : 0.35; c.lineWidth = ch === here ? 2.5 : 1; c.beginPath(); c.moveTo(from[0], from[1]); c.bezierCurveTo((from[0] + x) / 2, from[1], (from[0] + x) / 2, Y(i), x + 2, Y(i)); c.stroke(); c.globalAlpha = 1; } });
      L.forEach(([ch, s], i) => { const on = ch === here, W = a * 0.62; c.fillStyle = color(on ? 'one' : 'panel-2'); c.fillRect(x + 2, Y(i) - b / 2 + 2, W, b - 4); if (!on) { c.fillStyle = color('one'); c.globalAlpha = 0.28; c.fillRect(x + 2, Y(i) - b / 2 + 2, W * (s.uses / most), b - 4); c.globalAlpha = 1; } say(c, ch, x + 2 + W / 2, Y(i), { align: 'center', size: 15, weight: on ? 600 : 400, ink: on ? 'panel' : 'ink-strong' }); if (s.ends) { c.beginPath(); c.arc(x + W - 4, Y(i) - b / 2 + 8, 2.5, 0, 7); c.fillStyle = color(on ? 'panel' : 'two'); c.fill(); } spots.push([x + 2, Y(i) - b / 2 + 2, W, b - 4, pre + ch]); if (on) goes = [x + 2 + W, Y(i)]; });
      if (all.length > L.length) say(c, `+ ${all.length - L.length}`, x + a * 0.33, Y(ROWS) - 2, { align: 'center', size: 11 }); if (!all.length) say(c, 'end', x + 6, from ? from[1] : Y(0), { size: 12 }); from = goes;
    } const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    const t = down(root, start), F = finish(root, start); out.innerHTML = `${start ? `“${start}” begins <b>${t.words}</b> different word${t.words > 1 ? 's' : ''}${t.ends ? ', and it is a word itself' : ''}` : `The text has ${root.words} different words`}. The most frequent: ${F.map(([v, n]) => `${v} (${n})`).join(', ')}. The whole tree has ${size.toLocaleString('en-US')} nodes, and the words together have ${[...new Set(LIST)].join('').length.toLocaleString('en-US')} letters.`;
  }, () => 6 + 30 * 9 + 26);
  back.addEventListener('click', () => { start = start.slice(0, -1); redraw(); }); begin.addEventListener('click', () => { start = ''; redraw(); });
}
