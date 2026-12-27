// Which two numbers of a sorted list have a given sum? In the table of all sums, each step crosses out a whole row or a whole column.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The steps from the corner with the smallest and the largest number: which two, their sum, and whether it's too much, too little or a hit. */
export function walk(list, want) { const out = []; let i = 0, j = list.length - 1; while (i < j) { const sum = list[i] + list[j], is = sum === want ? 'hit' : sum > want ? 'much' : 'little'; out.push({ i, j, sum, is }); if (is === 'hit') break; if (is === 'much') j--; else i++; } return out; }
/** Sorted, all different, from 1 to 60. */
export function numbers(random, n = 12) { const S = new Set(); while (S.size < n) S.add(1 + Math.floor(random() * 60)); return [...S].sort((a, b) => a - b); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [step, all, other] = $$('.button', fig), random = randomFrom('two fingers'); let list = numbers(random), want = 48, k = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const n = list.length, a = Math.min(32, (w - 4) / (n + 1)), left = (w - a * (n + 1)) / 2, W = walk(list, want), P = W.slice(0, k), now = P[P.length - 1], over = k > W.length, X = (j) => left + (j + 1.5) * a, Y = (i) => 4 + (i + 1.5) * a, deadRow = new Set(P.slice(0, over ? undefined : -1).filter((p) => p.is === 'little').map((p) => p.i)), deadCol = new Set(P.slice(0, over ? undefined : -1).filter((p) => p.is === 'much').map((p) => p.j)), font = a > 27 ? 12 : 10.5;
    for (let i = 0; i < n; i++) { const L = now && i === now.i && !over, U = now && i === now.j && !over; say(c, list[i], X(-1), Y(i), { align: 'center', size: font, weight: L ? 600 : 400, ink: L ? 'ink-strong' : 'ink-3' }); say(c, list[i], X(i), Y(-1), { align: 'center', size: font, weight: U ? 600 : 400, ink: U ? 'ink-strong' : 'ink-3' }); }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = list[i] + list[j], out2 = deadRow.has(i) || deadCol.has(j); c.fillStyle = color(s === want ? 'three' : s > want ? 'two' : 'one'); c.globalAlpha = out2 ? 0.09 : s === want ? 0.85 : 0.3; c.fillRect(X(j) - a / 2, Y(i) - a / 2, a - 1.5, a - 1.5); c.globalAlpha = out2 ? 0.45 : 1; say(c, s, X(j) - 0.7, Y(i), { align: 'center', size: font, ink: out2 ? 'ink-3' : 'ink-strong' }); c.globalAlpha = 1; }
    c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; P.forEach((p, q) => { if (q) line(c, [X(P[q - 1].j), Y(P[q - 1].i)], [X(p.j), Y(p.i)]); }); if (now && !over) c.strokeRect(X(now.j) - a / 2 - 0.5, Y(now.i) - a / 2 - 0.5, a, a);
    const s = `${list[now.i]} + ${list[now.j]} = ${now.sum}`; out.innerHTML = over ? `The two fingers have met after ${W.length} steps. No two of these numbers add up to ${want}.` : now.is === 'hit' ? `${s}. <b>Found</b> after ${k} step${k > 1 ? 's' : ''}, and there are ${(n * (n - 1)) / 2} pairs.` : now.is === 'much' ? `${s} is too much. All other partners that ${list[now.j]} still has are larger, so <b>${list[now.j]} is out</b>.` : `${s} is too little. All other partners that ${list[now.i]} still has are smaller, so <b>${list[now.i]} is out</b>.`;
  }, (w) => 8 + 13 * Math.min(32, (w - 4) / 13));
  slider($('.slider', fig), (v) => { want = v; k = 1; if (ready) redraw(); }); step.addEventListener('click', () => { const W = walk(list, want), most = W[W.length - 1].is === 'hit' ? W.length : W.length + 1; k = k >= most ? 1 : k + 1; redraw(); }); all.addEventListener('click', () => { const W = walk(list, want); k = W[W.length - 1].is === 'hit' ? W.length : W.length + 1; redraw(); }); other.addEventListener('click', () => { list = numbers(random); k = 1; redraw(); }); ready = true; redraw();
}
