// A network of variables with arrows, and the blanket of the chosen one.

import { $, color, line, onCanvas, say } from '../kit.js';

/** A random network in rows, with arrows that only point downwards. */
export function weave(random = Math.random) { const rows = [3, 4, 4, 3], at = [], level = []; rows.forEach((n, r) => { for (let k = 0; k < n; k++) { at.push([(k + 0.5 + 0.36 * (random() - 0.5)) / n, (r + 0.5 + 0.22 * (random() - 0.5)) / rows.length]); level.push(r); } }); const ways = []; at.forEach((b, j) => { if (!level[j]) return; const up = at.map((a, i) => [level[i] === level[j] - 1 || (level[i] === level[j] - 2 && random() < 0.12) ? Math.hypot(a[0] - b[0], 0.6 * (a[1] - b[1])) : 9, i]).filter((q) => q[0] < 9).sort((p, q) => p[0] - q[0]); up.slice(0, random() < 0.55 ? 2 : 1 + +(random() < 0.3)).forEach(([, i]) => ways.push([i, j])); }); return { at, ways }; }
/** The parents, the children and the other parents of the children of i. */
export function around({ ways }, i) { const parents = ways.filter((w) => w[1] === i).map((w) => w[0]), children = ways.filter((w) => w[0] === i).map((w) => w[1]), others = [...new Set(ways.filter((w) => children.includes(w[1]) && w[0] !== i).map((w) => w[0]))].filter((k) => !parents.includes(k) && !children.includes(k)); return { parents, children, others }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), R = 15; let N = weave(), pick = 5, g = [1, 1]; const place = (i) => [R + 8 + N.at[i][0] * (g[0] - 2 * R - 16), R + 6 + N.at[i][1] * (g[1] - 2 * R - 12)], name = (i) => String.fromCharCode(65 + i);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [w, h]; const ink = color('ink-strong'), grey = color('ink-3'), panel = color('panel'), hue = [color('one'), color('two'), color('three')], B = around(N, pick), kind = (i) => (B.parents.includes(i) ? 0 : B.children.includes(i) ? 1 : B.others.includes(i) ? 2 : -1);
    for (const [i, j] of N.ways) { const a = place(i), b = place(j), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = [b[0] - u[0] * (R + 3), b[1] - u[1] * (R + 3)], on = i === pick || j === pick || (B.children.includes(j) && kind(i) >= 0); c.strokeStyle = c.fillStyle = on ? ink : grey; c.globalAlpha = on ? 1 : 0.45; c.lineWidth = on ? 2 : 1.25; line(c, [a[0] + u[0] * R, a[1] + u[1] * R], [e[0] - 6 * u[0], e[1] - 6 * u[1]]); c.beginPath(); c.moveTo(...e); c.lineTo(e[0] - 10 * u[0] + 4.5 * u[1], e[1] - 10 * u[1] - 4.5 * u[0]); c.lineTo(e[0] - 10 * u[0] - 4.5 * u[1], e[1] - 10 * u[1] + 4.5 * u[0]); c.fill(); c.globalAlpha = 1; }
    N.at.forEach((_, i) => { const [x, y] = place(i), k = kind(i); c.beginPath(); c.arc(x, y, i === pick ? R + 3 : R, 0, 7); c.fillStyle = panel; c.fill(); if (i === pick) { c.fillStyle = ink; c.fill(); } else if (k >= 0) { c.fillStyle = hue[k]; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; } else { c.strokeStyle = grey; c.globalAlpha = 0.6; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; } say(c, name(i), x, y + 0.5, { align: 'center', ink: i === pick || k >= 0 ? 'panel' : 'ink-3', size: 14, weight: 500 }); });
    const list = (l) => l.map(name).join(', ') || 'none'; out.innerHTML = `The blanket of <b>${name(pick)}</b>: parents ${list(B.parents)}, children ${list(B.children)}, other parents of the children ${list(B.others)}.`;
  }, (w) => (w >= 560 ? 330 : 330));
  const near = (e) => { const r = canvas.getBoundingClientRect(); return N.at.findIndex((_, i) => Math.hypot(place(i)[0] - e.clientX + r.left, place(i)[1] - e.clientY + r.top) < R + 6); }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = near(e) >= 0 ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = near(e); if (i >= 0) { pick = i; redraw(); } });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Variable. Use the arrow keys to choose another one.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick = (pick + d + N.at.length) % N.at.length; redraw(); }); canvas.after(b); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { N = weave(); redraw(); }); redraw();
}
