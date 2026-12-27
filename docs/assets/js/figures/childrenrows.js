// Families that have children until they like what they have: the share of girls in the village, and the mean over the families.

import { $, choices, color, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const MOST = 12;
/** When a couple is content, for a list of children (true is a girl). */
export const RULES = { girl: (f) => f[f.length - 1], both: (f) => f.includes(true) && f.includes(false), lead: (f) => f.filter(Boolean).length > f.length / 2, three: (f) => f.length === 3 };
export function family(rule, random = Math.random) { const f = []; do f.push(random() < 0.5); while (f.length < MOST && !RULES[rule](f)); return f; }
/** The share of girls among all children, and the mean of the shares of the families. */
export function shares(village) { const girls = village.map((f) => f.filter(Boolean).length), all = village.reduce((s, f) => s + f.length, 0); return { all: girls.reduce((a, b) => a + b, 0) / all, mean: village.reduce((s, f, i) => s + girls[i] / f.length, 0) / village.length, children: all }; }
/** The same two shares in an endless country, by going through all families that a rule allows. */
export function exact(rule) { let all = 0, girls = 0, mean = 0; const go = (f, p) => { for (const girl of [true, false]) { const g = [...f, girl], q = p / 2, n = g.filter(Boolean).length; if (g.length === MOST || RULES[rule](g)) { all += q * g.length; girls += q * n; mean += (q * n) / g.length; } else go(g, q); } }; go([], 1); return { all: girls / all, mean, children: all }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let rule = 'girl', seed = 1, village = null, many = null, wideNow = null, redraw = () => {};
  const fresh = (n) => { const g = randomFrom(`village ${seed} ${rule}`); village = Array.from({ length: n }, () => family(rule, g)); many = exact(rule); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const n = w >= 560 ? 44 : 22; if (wideNow !== n || !village) { wideNow = n; fresh(n); } const s = (w - 8) / n, base = 178, u = Math.min(s, 166 / MOST), D = shares(village); village.forEach((f, i) => f.forEach((girl, k) => { c.fillStyle = color(girl ? 'two' : 'one'); c.beginPath(); c.arc(4 + (i + 0.5) * s, base - (k + 0.5) * u, u * 0.42, 0, 7); c.fill(); })); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(4, base + 3); c.lineTo(w - 4, base + 3); c.stroke();
    const X = w >= 560 ? 214 : 128, W = w - X - 52, bar = (y, name, v, truth) => { say(c, name, 4, y + 8, { size: 12, ink: 'ink-2' }); c.fillStyle = color('one'); c.fillRect(X, y, W, 16); c.fillStyle = color('two'); c.fillRect(X, y, W * v, 16); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(X + W * truth, y - 4); c.lineTo(X + W * truth, y + 20); c.stroke(); say(c, `${(100 * v).toFixed(0)}%`, X + W + 8, y + 8, { size: 13, weight: 500, ink: 'ink-strong' }); };
    bar(208, w >= 560 ? 'Girls among all children' : 'All children', D.all, many.all); bar(238, w >= 560 ? 'Mean share over the families' : 'Mean of families', D.mean, many.mean);
    out.innerHTML = `${village.length} families have ${D.children} children, ${num(D.children / village.length, 1)} each. The black lines show a very large country: <b>${(100 * many.all).toFixed(0)}%</b> of all children are girls, and the mean of the families is <b>${(100 * many.mean).toFixed(0)}%</b>.`;
  }, () => 262);
  choices($('.seg', fig), rule, (v) => { rule = v; village = null; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; village = null; redraw(); }); redraw();
}
