// Who belongs together? Every point knows one above it, and the top of its tree is the name of its group.

import { $, $$, choices, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const N = 16;
export const alone = (n = N) => ({ up: Array.from({ length: n }, (_, i) => i), size: new Array(n).fill(1) });
/** The way from x to the top. */
export function climb(F, x) { const way = [x]; while (F.up[x] !== x) way.push((x = F.up[x])); return way; }
/** Looks up the top, and with `shorten` hangs everything on the way directly under it. */
export function find(F, x, shorten) { const way = climb(F, x), top = way[way.length - 1]; if (shorten) for (const v of way) F.up[v] = top; return { top, steps: way.length - 1 }; }
/** Joins the groups of a and b. Careless: the top of a goes under the top of b. Otherwise the smaller group goes under the larger one. */
export function join(F, a, b, rule) { let p = find(F, a, rule === 'both').top, q = find(F, b, rule === 'both').top; if (p === q) return false; if (rule !== 'careless' && F.size[p] > F.size[q]) [p, q] = [q, p]; F.up[p] = q; F.size[q] += F.size[p]; return true; }
export const depth = (F, x) => climb(F, x).length - 1;
/** An order of joining that makes the trees as deep as each rule allows. */
export const worst = (rule, n = N) => { if (rule === 'careless') return Array.from({ length: n - 1 }, (_, i) => [i, i + 1]); const out = []; for (let s = 1; s < n; s *= 2) for (let i = 0; i + s < n; i += 2 * s) out.push([i, i + s]); return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [two, bad, look, begin] = $$('.fig-controls > .button', fig), random = randomFrom('forest'); let F = alone(), rule = 'careless', text = '', hot = [];
  const redraw = onCanvas(canvas, (c, w, h) => {
    const kids = F.up.map(() => []); F.up.forEach((u, i) => { if (u !== i) kids[u].push(i); }); const wide = (i) => Math.max(1, kids[i].reduce((s, k) => s + wide(k), 0)), tops = F.up.map((u, i) => (u === i ? i : -1)).filter((i) => i >= 0), all = tops.reduce((s, i) => s + wide(i), 0), a = w / Math.max(all, 8), deep = Math.max(...F.up.map((_, i) => depth(F, i))), step = Math.min(52, (h - 34) / Math.max(1, deep)), r = Math.min(12, a * 0.45, step * 0.46), pos = []; let x = (w - all * a) / 2;
    const put = (i, left, d) => { const W = wide(i) * a; pos[i] = [left + W / 2, 17 + d * step]; let l = left; for (const k of kids[i]) { put(k, l, d + 1); l += wide(k) * a; } }; for (const t of tops) { put(t, x, 0); x += wide(t) * a; }
    F.up.forEach((u, i) => { if (u !== i) { const on = hot.includes(i) && hot.includes(u); c.strokeStyle = color(on ? 'two' : 'ink-3'); c.lineWidth = on ? 3 : 1.5; line(c, pos[i], pos[u]); } }); pos.forEach((p, i) => { c.beginPath(); c.arc(...p, r, 0, 7); c.fillStyle = color(F.up[i] === i ? 'three' : hot.includes(i) ? 'two' : 'one'); c.fill(); if (r > 7) say(c, i, p[0], p[1] + 0.5, { align: 'center', size: 11, weight: 600, ink: 'panel' }); });
    const mean = F.up.reduce((s, _, i) => s + depth(F, i), 0) / N; out.innerHTML = `${text || 'Everybody is alone. Join two groups, or try the order that is worst for this rule.'} ${tops.length} group${tops.length > 1 ? 's' : ''}. From a random point it takes <b>${num(mean, 2)}</b> steps to the top on average, and at most ${deep}.`;
  }, () => 260);
  const begins = () => { F = alone(); hot = []; text = ''; }, start = () => { begins(); for (let k = 0; k < 11; k++) join(F, Math.floor(random() * N), Math.floor(random() * N), rule); text = 'Some groups have been joined at random. Join more of them, or try the order that is worst for this rule.'; }; choices($('.seg', fig), rule, (v) => { rule = v; start(); redraw(); });
  two.addEventListener('click', () => { hot = []; const tops = F.up.filter((u, i) => u === i); if (tops.length < 2) begins(); else { let a, b; do { a = Math.floor(random() * N); b = Math.floor(random() * N); } while (climb(F, a).pop() === climb(F, b).pop()); join(F, a, b, rule); text = `The groups of ${a} and ${b} are one now.`; } redraw(); });
  bad.addEventListener('click', () => { begins(); for (const [a, b] of worst(rule)) join(F, a, b, rule === 'both' ? 'size' : rule); text = 'This order makes the tree as deep as it can get.'; redraw(); });
  look.addEventListener('click', () => { const D = F.up.map((_, i) => depth(F, i)), x = D.indexOf(Math.max(...D)); hot = climb(F, x); const { steps, top } = find(F, x, rule === 'both'); text = `From ${x} it took ${steps} step${steps === 1 ? '' : 's'} to ${top}.${rule === 'both' && steps > 1 ? ' Now everybody on the way hangs directly under the top.' : ''}`; redraw(); }); begin.addEventListener('click', () => { begins(); redraw(); }); start(); redraw();
}
