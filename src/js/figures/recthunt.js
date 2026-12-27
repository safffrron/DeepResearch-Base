// Colour the points of a small grid with two colours, and try to avoid a rectangle with four equal corners.

import { $, $$, color, onCanvas, picks, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The first rectangle with four equal corners, as [top, bottom, left, right], or null. */
export function find(G) { for (let a = 0; a < G.length; a++) for (let b = a + 1; b < G.length; b++) { const seen = [null, null]; for (let j = 0; j < G[0].length; j++) if (G[a][j] === G[b][j]) { const v = G[a][j]; if (seen[v] !== null) return [a, b, seen[v], j]; seen[v] = j; } } return null; }
/** A colouring without such a rectangle, or null if there is none. Points are filled one after the other, and a bad start is given up at once. */
export function solve(r, k) {
  const G = Array.from({ length: r }, () => new Array(k).fill(0)), bad = (i, j) => { for (let a = 0; a < i; a++) if (G[a][j] === G[i][j]) for (let q = 0; q < j; q++) if (G[a][q] === G[i][j] && G[i][q] === G[i][j]) return true; return false; }, go = (n) => { if (n === r * k) return true; const i = Math.floor(n / k), j = n % k; for (const v of [0, 1]) { G[i][j] = v; if (!bad(i, j) && go(n + 1)) return true; } return false; };
  return go(0) ? G : null;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), [random, one] = $$('.fig-controls > .button', fig), g = randomFrom('rect 5'); let r = 4, k = 6, G = [], how = 'chance', spots = [], ready = false, redraw = () => {}; const fill = () => { how = 'chance'; G = Array.from({ length: r }, () => Array.from({ length: k }, () => (g() < 0.5 ? 1 : 0))); };
  const chosen = picks(canvas, 'A point, to change its colour', () => spots, ([i, j]) => { G[i][j] = 1 - G[i][j]; how = 'you'; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!G.length) return; const u = Math.min((w - 20) / k, (h - 16) / r, 74), X = (w - u * k) / 2, Y = (h - u * r) / 2, at = (i, j) => [X + (j + 0.5) * u, Y + (i + 0.5) * u], R = Math.min(17, u * 0.32), hit = find(G); spots = []; if (hit) { const [a, b, p, q] = hit, [x0, y0] = at(a, p), [x1, y1] = at(b, q); c.fillStyle = color(G[a][p] ? 'four' : 'one'); c.globalAlpha = 0.14; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1; c.strokeStyle = color(G[a][p] ? 'four' : 'one'); c.lineWidth = 3; c.strokeRect(x0, y0, x1 - x0, y1 - y0); }
    G.forEach((row, i) => row.forEach((v, j) => { const [x, y] = at(i, j); c.fillStyle = color(v ? 'four' : 'one'); c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); spots.push([x - u / 2, y - u / 2, u, u, [i, j]]); })); const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...key.slice(0, 4)); }
    const can = (r === 3 && k <= 6) || (r === 4 && k <= 6) || (r === 5 && k <= 4); const size = `${r} rows and ${k} columns`; out.innerHTML = hit ? `There’s a rectangle with four equal corners. With ${size} it ${can ? 'can be avoided' : '<b>can’t be avoided</b>'}.` : how === 'you' ? `<b>No rectangle!</b> You’ve made it, with ${size}.` : how === 'shown' ? `<b>No rectangle.</b> This is one way to do it with ${size}.` : `<b>No rectangle</b> with ${size}, just by chance.`; one.disabled = !can;
  }, (w) => Math.min(250, ((w - 20) / k) * r + 16));
  slider(S[0], (v) => { r = v; fill(); if (ready) redraw(); }, (v) => String(v)); slider(S[1], (v) => { k = v; fill(); if (ready) redraw(); }, (v) => String(v)); random.addEventListener('click', () => { fill(); redraw(); }); one.addEventListener('click', () => { G = solve(r, k) ?? G; how = 'shown'; redraw(); }); ready = true; redraw();
}
