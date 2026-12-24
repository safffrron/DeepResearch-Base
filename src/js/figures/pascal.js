// Pascal's triangle, the ways that lead to a place, and the pattern of the multiples of a number.

import { $, clamp, color, onCanvas, say, slider } from '../kit.js';

/** The rows of the triangle, exactly. */
export const triangle = (n) => { const T = [[1n]]; for (let i = 1; i <= n; i++) T.push(Array.from({ length: i + 1 }, (_, k) => (k ? T[i - 1][k - 1] : 0n) + (k < i ? T[i - 1][k] : 0n))); return T; };
const T = triangle(64);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let rows = 10, m = 2, pick = [6, 2], ways = [], g = [0, 0, 20], ready = false;
  const draw = () => { const [n, k] = pick; ways = Array.from({ length: 24 }, () => { const s = [...Array(k).fill(1), ...Array(n - k).fill(0)].map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); let c = 0; return [[0, 0], ...s.map((v, i) => [i + 1, (c += v)])]; }); }, X = (n, k) => g[0] + (k - n / 2) * g[2], Y = (n) => g[1] + n * g[2] * 0.86;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = Math.min((w - 4) / (rows + 1), (h - 6) / (rows * 0.86 + 1)), ink = color('ink-strong'), blue = color('one'), amber = color('two'), soft = color('panel-2'), R = s * (rows < 16 ? 0.46 : 0.5); g = [w / 2, 3 + s / 2, s]; for (let n = 0; n <= rows; n++) for (let k = 0; k <= n; k++) { const v = T[n][k], none = v % BigInt(m) === 0n; c.fillStyle = none ? soft : blue; c.globalAlpha = none ? 1 : 0.82; if (s > 9) { c.beginPath(); c.arc(X(n, k), Y(n), R, 0, 7); c.fill(); } else c.fillRect(X(n, k) - s / 2, Y(n) - s * 0.43, s - 0.4, s * 0.86 - 0.4); c.globalAlpha = 1; }
    if (pick[0] <= rows) { c.strokeStyle = amber; c.lineWidth = Math.max(1.25, s * 0.07); c.lineJoin = 'round'; c.globalAlpha = 0.5; for (const q of ways) { c.beginPath(); q.forEach(([n, k], i) => c[i ? 'lineTo' : 'moveTo'](X(n, k), Y(n))); c.stroke(); } c.globalAlpha = 1; c.beginPath(); c.arc(X(...pick), Y(pick[0]), Math.max(R, 5), 0, 7); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); } for (let n = 0; n <= rows; n++) for (let k = 0; k <= n; k++) { const t = String(T[n][k]), size = Math.min(15, (s * 0.8) / Math.max(1.6, t.length * 0.62)); if (size > 7.5) say(c, t, X(n, k), Y(n) + 0.5, { align: 'center', ink: T[n][k] % BigInt(m) ? 'panel' : 'ink-strong', size, weight: 500 }); }
    const v = T[pick[0]][pick[1]]; out.innerHTML = `Row ${pick[0]}, place ${pick[1]}: <b>${v.toLocaleString('en')}</b> ${v === 1n ? 'way leads' : 'ways lead'} here, with ${pick[1]} of ${pick[0]} steps to the right. ${v % BigInt(m) ? `This is not a multiple of ${m}.` : `This is a multiple of ${m}.`}`;
  }, (w) => Math.min(380, w * 0.92));
  const hit = (e) => { const q = canvas.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, n = Math.round((y - g[1]) / g[2] / 0.86), k = Math.round((x - g[0]) / g[2] + n / 2); return n >= 0 && n <= rows && k >= 0 && k <= n ? [n, k] : null; }, set = (n, k) => { pick = [n, k]; draw(); redraw(); }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const q = hit(e); if (q) set(...q); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Place in the triangle. Use the arrow keys to move it.'); b.addEventListener('keydown', (e) => { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const n = clamp(pick[0] + d[0], 0, rows); set(n, clamp(pick[1] + d[1], 0, n)); }); canvas.after(b);
  slider(A, (v) => { rows = v; if (!ready) return; if (pick[0] > rows) set(rows, Math.min(pick[1], rows)); redraw(); }); slider(B, (v) => { m = v; if (ready) redraw(); }); draw(); ready = true; redraw();
}
