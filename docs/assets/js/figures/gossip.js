// Messages on a tree. After two sweeps every variable knows its exact probability.

import { $, color, line, onCanvas, say } from '../kit.js';

export const TREE = { at: [[0.07, 0.24], [0.07, 0.78], [0.26, 0.5], [0.46, 0.5], [0.46, 0.12], [0.66, 0.5], [0.7, 0.9], [0.86, 0.26], [0.95, 0.7]], ways: [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [5, 7], [7, 8]] };
const J = 1.25;
/** Each variable has a slight wish of its own, as odds for amber. Neighbours agree with odds of e^J to 1. */
export const WISH = [0, 0.4, 0, -0.3, 0, 0.2, 0, 0, -0.4];
const near = TREE.at.map((_, i) => TREE.ways.filter((w) => w.includes(i)).map(([a, b]) => (a === i ? b : a)));
/** The message from i to j as log odds, from what the others have told i. */
export function tell(i, j, m, seen) { const s = seen[i] !== null ? (seen[i] ? 60 : -60) : WISH[i] + near[i].filter((k) => k !== j).reduce((a, k) => a + m[`${k} ${i}`], 0), a = Math.exp(J); return Math.log((a * Math.exp(s / 2) + Math.exp(-s / 2)) / (Math.exp(s / 2) + a * Math.exp(-s / 2))); }
export const ready = (m) => TREE.ways.flatMap(([a, b]) => [[a, b], [b, a]]).filter(([i, j]) => m[`${i} ${j}`] === undefined && near[i].every((k) => k === j || m[`${k} ${i}`] !== undefined));
export const belief = (i, m, seen) => (seen[i] !== null ? +seen[i] : 1 / (1 + Math.exp(-WISH[i] - near[i].reduce((a, k) => a + (m[`${k} ${i}`] ?? 0), 0))));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, all, forget] = fig.querySelectorAll('.fig-controls > .button'), R = 19; let m = {}, seen = TREE.at.map(() => null), last = [], focus = -1, g = [1, 1]; const place = (i) => [R + 5 + TREE.at[i][0] * (g[0] - 2 * R - 10), R + 5 + TREE.at[i][1] * (g[1] - 2 * R - 10)], send = () => { last = ready(m); const news = last.map(([i, j]) => [`${i} ${j}`, tell(i, j, m, seen)]); for (const [k, v] of news) m[k] = v; redraw(); return last.length; }, turn = (i) => { seen[i] = seen[i] === null ? false : seen[i] === false ? true : null; m = {}; last = []; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [w, h]; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), panel = color('panel'); c.lineWidth = 2; c.strokeStyle = grey; for (const [i, j] of TREE.ways) line(c, place(i), place(j));
    for (const k in m) { const [i, j] = k.split(' ').map(Number), a = place(i), b = place(j), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]], hot = last.some(([p, q]) => p === i && q === j), s = l / 2, x = a[0] + u[0] * s + v[0] * 9, y = a[1] + u[1] * s + v[1] * 9, p = 1 / (1 + Math.exp(-m[k])), size = hot ? 9 : 7; c.beginPath(); c.moveTo(x + u[0] * size, y + u[1] * size); c.lineTo(x - u[0] * size + v[0] * size * 0.75, y - u[1] * size + v[1] * size * 0.75); c.lineTo(x - u[0] * size - v[0] * size * 0.75, y - u[1] * size - v[1] * size * 0.75); c.closePath(); c.fillStyle = panel; c.fill(); c.fillStyle = p > 0.5 ? amber : blue; c.globalAlpha = 0.25 + 1.5 * Math.abs(p - 0.5); c.fill(); c.globalAlpha = 1; c.strokeStyle = hot ? ink : grey; c.lineWidth = hot ? 1.75 : 1; c.stroke(); }
    TREE.at.forEach((_, i) => { const [x, y] = place(i), p = belief(i, m, seen); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = panel; c.fill(); c.save(); c.clip(); c.fillStyle = blue; c.globalAlpha = 0.8; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.globalAlpha = 1; c.fillStyle = panel; c.fillRect(x - R, y + R - 2 * R * p, 2 * R, 2 * R * p); c.fillStyle = amber; c.globalAlpha = 0.85; c.fillRect(x - R, y + R - 2 * R * p, 2 * R, 2 * R * p); c.restore(); c.beginPath(); c.arc(x, y, R, 0, 7); c.strokeStyle = seen[i] !== null || focus === i ? ink : grey; c.lineWidth = seen[i] !== null ? 4 : focus === i ? 3 : 1.5; c.stroke(); say(c, String(Math.round(100 * p)), x, y + 0.5, { align: 'center', ink: 'panel', size: 13, weight: 500 }); });
    const n = Object.keys(m).length; out.innerHTML = n === 2 * TREE.ways.length ? 'All 16 messages are sent. Every number is now the exact probability of amber, given what you have observed.' : n ? `<b>${n}</b> of 16 messages are sent, ${last.length} of them in this step. ${ready(m).length} more are ready now.` : 'Each number is what the variable believes by itself, in percent for amber. Only the leaves can send something now.';
  }, (w) => (w >= 560 ? 280 : 300));
  const hit = (e) => { const r = canvas.getBoundingClientRect(); return TREE.at.findIndex((_, i) => Math.hypot(place(i)[0] - e.clientX + r.left, place(i)[1] - e.clientY + r.top) < R + 5); }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) >= 0 ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = hit(e); if (i >= 0) turn(i); });
  canvas.after(...TREE.at.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `Variable ${i + 1}. Press Enter to observe blue, then amber, then nothing.`); b.addEventListener('click', () => turn(i)); b.addEventListener('focus', () => { focus = i; redraw(); }); b.addEventListener('blur', () => { focus = -1; redraw(); }); return b; }));
  one.addEventListener('click', send); all.addEventListener('click', () => { while (send()); }); forget.addEventListener('click', () => { seen = TREE.at.map(() => null); m = {}; last = []; redraw(); }); redraw();
}
