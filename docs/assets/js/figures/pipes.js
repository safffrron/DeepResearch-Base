// Six causal graphs. Hold nodes fixed until only the effect itself can flow from X to Y.

import { $, arrow, choices, clamp, color, math, num, onCanvas, say, withMath } from '../kit.js';

/** Nodes with their places, a star for those that can't be measured, and arrows with their strengths. */
export const GRAPHS = {
  1: { nodes: { X: [0.1, 0.62], Y: [0.9, 0.62], Z: [0.5, 0.18] }, arrows: ['Z>X 0.8', 'Z>Y 0.9', 'X>Y 1'] },
  2: { nodes: { X: [0.1, 0.62], Y: [0.9, 0.62], Z: [0.5, 0.14], M: [0.5, 0.62] }, arrows: ['Z>X 0.8', 'Z>Y 0.9', 'X>M 1', 'M>Y 1'] },
  3: { nodes: { X: [0.1, 0.4], Y: [0.9, 0.4], C: [0.5, 0.84] }, arrows: ['X>Y 1', 'X>C 0.9', 'Y>C 0.9'] },
  4: { nodes: { X: [0.1, 0.8], Y: [0.9, 0.8], A: [0.22, 0.14], B: [0.78, 0.14], Z: [0.5, 0.46] }, hidden: 'AB', arrows: ['A>X 0.9', 'A>Z 0.9', 'B>Z 0.9', 'B>Y 0.9', 'X>Y 1'] },
  5: { nodes: { X: [0.1, 0.8], Y: [0.9, 0.8], A: [0.22, 0.14], B: [0.78, 0.14], Z: [0.5, 0.42] }, arrows: ['A>X 0.8', 'A>Z 0.8', 'B>Z 0.8', 'B>Y 0.8', 'Z>X 0.7', 'Z>Y 0.7', 'X>Y 1'] },
  6: { nodes: { X: [0.1, 0.52], Y: [0.9, 0.52], U: [0.2, 0.12], W: [0.62, 0.12], M: [0.5, 0.52], C: [0.42, 0.88], D: [0.76, 0.9] }, hidden: 'U', arrows: ['U>X 0.9', 'U>W 0.9', 'W>Y 0.9', 'X>M 1', 'M>Y 1', 'X>C 0.8', 'Y>C 0.8', 'C>D 0.9'] },
};
const read = (G) => G.arrows.map((s) => { const [e, k] = s.split(' '); return [...e.split('>'), Number(k)]; });
export function below(G, v) { const out = new Set(), go = (u) => { for (const [a, b] of read(G)) if (a === u && !out.has(b)) { out.add(b); go(b); } }; go(v); return out; }
/** All ways from X to Y without repetition, and for each of them its kind and whether it is open. */
export function ways(G, fixed) {
  const E = read(G), list = [], go = (path, dirs) => { const u = path[path.length - 1]; if (u === 'Y') { list.push([path, dirs]); return; } for (const [a, b] of E) { const v = a === u ? b : b === u ? a : null; if (v && !path.includes(v)) go([...path, v], [...dirs, a === u]); } }; go(['X'], []);
  return list.map(([path, dirs]) => { let open = true; for (let i = 1; i < path.length - 1; i++) { const v = path[i], collider = dirs[i - 1] && !dirs[i]; if (collider ? !fixed.has(v) && ![...below(G, v)].some((d) => fixed.has(d)) : fixed.has(v)) open = false; } return { path, dirs, open, cause: dirs.every(Boolean) }; });
}
/** The covariance matrix of a linear model on this graph, with noises of variance 1. */
export function covariance(G) { const E = read(G), ids = [], all = Object.keys(G.nodes); while (ids.length < all.length) for (const v of all) if (!ids.includes(v) && E.every(([a, b]) => b !== v || ids.includes(a))) ids.push(v); const T = {}; for (const v of ids) { T[v] = Object.fromEntries(ids.map((u) => [u, u === v ? 1 : 0])); for (const [a, b, k] of E) if (b === v) for (const u of ids) T[v][u] += k * T[a][u]; } return { T, S: (a, b) => ids.reduce((s, u) => s + T[a][u] * T[b][u], 0) }; }
/** The coefficient of X in a regression of Y on X and the fixed nodes, for very many data. */
export function estimate(G, fixed) { const { S } = covariance(G), v = ['X', ...fixed], A = v.map((a) => [...v.map((b) => S(a, b)), S(a, 'Y')]); for (let i = 0; i < v.length; i++) { const p = A[i][i]; for (let j = i; j <= v.length; j++) A[i][j] /= p; for (let r = 0; r < v.length; r++) if (r !== i) { const q = A[r][i]; for (let j = i; j <= v.length; j++) A[r][j] -= q * A[i][j]; } } return A[0][v.length]; }
export const truth = (G) => covariance(G).T.Y.X;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), R = 18; let id = '1', fixed = new Set(), focus = null, g = [0, 0, 1, 1]; const G = () => GRAPHS[id], at = (v) => [g[0] + G().nodes[v][0] * g[2], g[1] + G().nodes[v][1] * g[3]], free = () => Object.keys(G().nodes).filter((v) => v !== 'X' && v !== 'Y' && !(G().hidden ?? '').includes(v)), toggle = (v) => { if (!v) return; if (fixed.has(v)) fixed.delete(v); else fixed.add(v); redraw(); };
  const near = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return free().find((v) => Math.hypot(at(v)[0] - x, at(v)[1] - y) < R + 8); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [6, 4, w - 12, h - 8]; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), panel = color('panel'), W = ways(G(), fixed), show = (p) => p.path.reduce((s, v, i) => s + (i ? (p.dirs[i - 1] ? ' → ' : ' ← ') : '') + `<i>${v}</i>`, '');
    c.lineCap = 'round'; c.lineJoin = 'round'; for (const p of W.filter((q) => q.open)) { c.strokeStyle = p.cause ? blue : amber; c.globalAlpha = 0.42; c.lineWidth = 13; c.beginPath(); p.path.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...at(v))); c.stroke(); } c.globalAlpha = 1; c.lineCap = 'butt';
    for (const [a, b] of read(G())) { const p = at(a), q = at(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; arrow(c, [p[0] + u[0] * (R + 2), p[1] + u[1] * (R + 2)], [q[0] - u[0] * (R + 4), q[1] - u[1] * (R + 4)], ink, { width: 1.75, head: 10 }); }
    for (const v of Object.keys(G().nodes)) { const [x, y] = at(v), end = v === 'X' || v === 'Y', hid = (G().hidden ?? '').includes(v), on = fixed.has(v); c.beginPath(); if (on) c.rect(x - R + 1, y - R + 1, 2 * R - 2, 2 * R - 2); else c.arc(x, y, R, 0, 7); c.fillStyle = end || on ? ink : panel; c.fill(); c.strokeStyle = focus === v ? blue : ink; c.lineWidth = focus === v ? 3.5 : hid ? 1.5 : 2; if (hid) c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); math(c, v, x, y, { align: 'center', size: 19, ink: end || on ? panel : hid ? grey : ink, on: null }); }
    const wrong = W.filter((p) => p.open && !p.cause), cut = W.filter((p) => p.cause && !p.open), e = estimate(G(), fixed), t = truth(G()), names = [...fixed].sort().map((v) => `<i>${v}</i>`).join(' and '), good = !wrong.length && !cut.length && Math.abs(e - t) < 1e-9;
    out.innerHTML = `${fixed.size ? `Held fixed: ${names}.` : 'Nothing is held fixed.'} The estimate is <b>${num(e)}</b>, and the true effect is ${num(t)}. ${good ? '<b>Solved.</b> Only the effect itself is open.' : `${wrong.length ? `Misleading and open: ${wrong.map(show).join(', ')}. ` : ''}${cut.length ? `You have closed the effect: ${cut.map(show).join(', ')}.` : ''}${!wrong.length && !cut.length ? 'All ways are as they should be, but you hold something fixed that <i>X</i> influences.' : ''}`}`;
  }, (w) => (w >= 560 ? 320 : 290));
  canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = near(e) ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => toggle(near(e)));
  const slots = [0, 1, 2, 3].map((i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.addEventListener('click', () => toggle(free()[i])); b.addEventListener('focus', () => { focus = free()[i]; redraw(); }); b.addEventListener('blur', () => { focus = null; redraw(); }); return b; }); canvas.after(...slots); const label = () => slots.forEach((b, i) => { const v = free()[i]; b.hidden = !v; b.setAttribute('aria-label', `Node ${v}. Press Enter to hold it fixed or to let it go.`); });
  choices($('.seg', fig), id, (v) => { id = v; fixed = new Set(); label(); redraw(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { fixed = new Set(); redraw(); }); label(); withMath(redraw);
}
