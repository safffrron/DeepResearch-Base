// A tree of pages. A page has room for four keys. If a fifth one comes, the page is split, and the middle key moves up.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const ROOM = 4, MANY = 26;
export const order = (kind) => { const l = Array.from({ length: MANY }, (_, i) => 10 + 3 * i + (i % 2)); if (kind === 'chance') { const R = randomFrom('pages 4'); for (let i = MANY - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } } return l; };
/** A page is { keys, kids }, and kids is empty at the bottom. Gives the new root, and the pages that had to be written. */
export function insert(root, key) {
  const wrote = new Set(), go = (p) => { let i = p.keys.findIndex((k) => k > key); if (i < 0) i = p.keys.length; if (!p.kids.length) p.keys.splice(i, 0, key); else { const up = go(p.kids[i]); if (!up) return null; p.keys.splice(i, 0, up.key); p.kids.splice(i + 1, 0, up.page); } wrote.add(p); if (p.keys.length <= ROOM) return null; const m = ROOM / 2, page = { keys: p.keys.splice(m + 1), kids: p.kids.splice(m + 1) }, k = p.keys.pop(); wrote.add(page); return { key: k, page }; };
  const up = go(root); if (up) { root = { keys: [up.key], kids: [root, up.page] }; wrote.add(root); } return { root, wrote };
}
export function build(keys) { let root = { keys: [], kids: [] }, wrote = new Set(), all = 0; for (const k of keys) { ({ root, wrote } = insert(root, k)); all += wrote.size; } return { root, wrote, all }; }
export const levels = (root) => { const out = [[root]]; while (out[out.length - 1][0].kids.length) out.push(out[out.length - 1].flatMap((p) => p.kids)); return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'chance', n = 12, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const K = order(kind).slice(0, n), { root, wrote } = build(K), L = levels(root), last = K[n - 1], pos = new Map(), low = L[L.length - 1], bw = Math.min(34, (w - 4) / low.length - 5), gap = Math.min(26, (w - low.length * bw) / Math.max(1, low.length - 1)), x0 = (w - low.length * bw - (low.length - 1) * gap) / 2, kw = 25, yOf = (i) => 14 + i * 58, bottom = 14 + 2 * 58;
    low.forEach((p, i) => pos.set(p, x0 + i * (bw + gap) + bw / 2)); for (let i = L.length - 2; i >= 0; i--) L[i].forEach((p) => pos.set(p, (pos.get(p.kids[0]) + pos.get(p.kids[p.kids.length - 1])) / 2));
    const shift = bottom - yOf(L.length - 1); L.forEach((row, i) => row.forEach((p) => p.kids.forEach((q) => { c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; line(c, [pos.get(p), yOf(i) + shift + 25], [pos.get(q), yOf(i + 1) + shift]); })));
    L.forEach((row, i) => row.forEach((p) => { const leaf = !p.kids.length, W = leaf ? bw : p.keys.length * kw + 8, H = leaf ? ROOM * 19 + 6 : 26, X = pos.get(p) - W / 2, Y = yOf(i) + shift, hot = wrote.has(p); c.fillStyle = color(hot ? 'two' : 'panel-2'); c.globalAlpha = hot ? 0.35 : 1; c.beginPath(); c.roundRect(X, Y, W, H, 5); c.fill(); c.globalAlpha = 1; if (hot) { c.strokeStyle = color('two'); c.lineWidth = 1.5; c.stroke(); } p.keys.forEach((k, j) => say(c, k, leaf ? pos.get(p) : X + 4 + (j + 0.5) * kw, leaf ? Y + 13 + j * 19 : Y + 13.5, { align: 'center', size: 13, weight: k === last ? 700 : 500, ink: k === last ? 'four' : 'ink-strong' })); }));
    const pages = L.reduce((s, r) => s + r.length, 0); out.innerHTML = `${n} key${n > 1 ? 's' : ''} in ${pages} page${pages > 1 ? 's' : ''} and <b>${L.length} level${L.length > 1 ? 's' : ''}</b>. The key ${last} came last, and ${wrote.size === 1 ? 'one page was written' : `${wrote.size} pages were written`}. The pages are ${Math.round((100 * n) / (pages * ROOM))}% full.`;
  }, () => 14 + 2 * 58 + 4 * 19 + 10);
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
