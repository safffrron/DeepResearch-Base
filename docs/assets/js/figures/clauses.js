// A formula becomes a graph: a triangle for each clause, and an edge between every letter and its opposite. One corner in each triangle without an edge between them is a solution.

import { $, $$, color, line, onCanvas, picks } from '../kit.js';
import { randomFrom } from '../maze.js';

const LETTERS = ['x', 'y', 'z'];
/** Five different clauses with x, y and z. A clause is a list of three numbers: 1 stands for x, -1 for not x, 2 for y, and so on. */
export function formula(random) { const all = Array.from({ length: 8 }, (_, m) => [0, 1, 2].map((i) => (m & (1 << i) ? i + 1 : -i - 1))); for (let i = 7; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all.slice(0, 5); }
/** The corners, three for each clause, and the edges. */
export function graphOf(F) { const corners = F.flatMap((q, clause) => q.map((letter) => ({ clause, letter }))), edges = []; corners.forEach((p, i) => corners.forEach((q, j) => { if (i < j && (p.clause === q.clause || p.letter === -q.letter)) edges.push([i, j]); })); return { corners, edges }; }
/** All ways to choose yes or no for the letters that make every clause true. */
export const solutions = (F, letters = 3) => Array.from({ length: 2 ** letters }, (_, m) => Array.from({ length: letters }, (__, i) => !!(m & (1 << i)))).filter((v) => F.every((q) => q.some((l) => v[Math.abs(l) - 1] === l > 0)));
/** One true corner in each triangle. */
export const cornersFor = (F, v) => F.map((q, clause) => 3 * clause + q.findIndex((l) => v[Math.abs(l) - 1] === l > 0));
export const clashes = (chosen, edges) => edges.filter(([i, j]) => chosen.has(i) && chosen.has(j));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [solve, other] = $$('.button', fig), random = randomFrom('clauses'); let F = formula(random), G = graphOf(F), chosen = new Set(), spots = [], redraw = () => {};
  const name = (l) => (l > 0 ? '' : '¬') + LETTERS[Math.abs(l) - 1], key = picks(canvas, 'A corner of a triangle', () => spots, (i) => { if (chosen.has(i)) chosen.delete(i); else chosen.add(i); redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = [Math.min(w / 2 - 46, 230), h / 2 - 46], small = w >= 560 ? 33 : 27, at = G.corners.map((_, i) => { const t = -Math.PI / 2 + (2 * Math.PI * Math.floor(i / 3)) / F.length, s = t + (2 * Math.PI * (i % 3)) / 3; return [w / 2 + R[0] * Math.cos(t) + small * Math.cos(s), h / 2 + 6 + R[1] * Math.sin(t) + small * Math.sin(s)]; }), bad = clashes(chosen, G.edges), r = 13; spots = at.map(([x, y], i) => [x - r - 3, y - r - 3, 2 * r + 6, 2 * r + 6, i]);
    for (const [i, j] of G.edges) { const same = G.corners[i].clause === G.corners[j].clause, wrong = bad.some(([p, q]) => p === i && q === j); c.strokeStyle = color(wrong ? 'four' : same ? 'ink-2' : 'ink-3'); c.lineWidth = wrong ? 3 : same ? 1.75 : 1; c.globalAlpha = wrong || same ? 1 : 0.45; line(c, at[i], at[j]); c.globalAlpha = 1; }
    G.corners.forEach(({ letter }, i) => { const on = chosen.has(i), wrong = bad.some((e) => e.includes(i)), [x, y] = at[i]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color(on ? (wrong ? 'four' : 'three') : 'panel'); c.fill(); c.strokeStyle = color(on ? (wrong ? 'four' : 'three') : 'ink-2'); c.lineWidth = 1.5; c.stroke(); c.fillStyle = color(on ? 'panel' : 'ink-strong'); c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name(letter), x, y + 0.5); });
    const k = key(); if (k) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...k.slice(0, 4)); }
    const yes = new Set([...chosen].map((i) => G.corners[i].letter)), full = new Set([...chosen].map((i) => G.corners[i].clause)).size, value = LETTERS.map((l, i) => `${l} = ${yes.has(i + 1) ? 'yes' : yes.has(-i - 1) ? 'no' : 'free'}`).join(', ');
    out.innerHTML = `${F.map((q) => `(${q.map((l) => (yes.has(l) ? `<b>${name(l)}</b>` : name(l))).join(' or ')})`).join(' and ')}.<br>${bad.length ? 'Two of your corners are joined, and that isn’t allowed.' : full === F.length ? `<b>Solved</b> with ${value}. Every clause has something true.` : `You have one corner in ${full} of ${F.length} triangles.`}`;
  }, (w) => (w >= 560 ? 330 : 330));
  solve.addEventListener('click', () => { const all = solutions(F); chosen = new Set(cornersFor(F, all[Math.floor(random() * all.length)])); redraw(); }); other.addEventListener('click', () => { F = formula(random); G = graphOf(F); chosen = new Set(); redraw(); });
}
