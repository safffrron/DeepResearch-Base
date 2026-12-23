// Random walks in one, two and three dimensions, and how many of them have come home.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';

const MANY = 1000, LONG = 10000, SHOWN = 3000;
/** The time of the first return to the start, or 0 if there was none in time. */
export function home(d, random = Math.random, long = LONG) { let x = 0, y = 0, z = 0; for (let n = 1; n <= long; n++) { const u = Math.floor(2 * d * random()), s = u & 1 ? 1 : -1; if (u < 2) x += s; else if (u < 4) y += s; else z += s; if (!x && !y && !z) return n; } return 0; }
export function path(d, random = Math.random) { const P = [[0, 0, 0]]; for (let n = 1; n <= SHOWN; n++) { const p = [...P[n - 1]], u = Math.floor(2 * d * random()); p[u >> 1] += u & 1 ? 1 : -1; P.push(p); } return P; }
/** The exact share that has returned after 2n steps, for one and two dimensions. */
export function exact(d, N) { const u = new Float64Array(N + 1); u[0] = 1; for (let n = 1, c = 1; n <= N; n++) { c *= (2 * n - 1) / (2 * n); u[n] = c ** d; } const f = new Float64Array(N + 1), F = new Float64Array(N + 1); for (let n = 1; n <= N; n++) { let s = u[n]; for (let k = 1; k < n; k++) s -= f[k] * u[n - k]; f[n] = s; F[n] = F[n - 1] + s; } return F; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), memory = {}; let d = 2, one = path(2), times = [];
  const fresh = () => { one = path(d); times = Array.from({ length: MANY }, () => home(d)).filter(Boolean).sort((a, b) => a - b); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), box = [0, 0, w, 200], flat = one.map(([x, y, z]) => (d === 1 ? null : d === 2 ? [x, -y] : [x - 0.5 * z, -y + 0.32 * z])); let back = one.findIndex((p, i) => i && !p[0] && !p[1] && !p[2]); if (back < 0) back = one.length - 1;
    let Q; if (d === 1) { const m = Math.max(12, ...one.map((p) => Math.abs(p[0]))); Q = (i) => [10 + (i / SHOWN) * (w - 20), 100 - (one[i][0] / m) * 92]; c.strokeStyle = soft; c.lineWidth = 1; line(c, [10, 100], [w - 10, 100]); } else { const xs = flat.map((p) => p[0]), ys = flat.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((w - 40) / (x1 - x0 + 1), 184 / (y1 - y0 + 1), 14); Q = (i) => [w / 2 + (flat[i][0] - (x0 + x1) / 2) * k, 100 + (flat[i][1] - (y0 + y1) / 2) * k]; }
    const draw = (a, b) => { c.beginPath(); for (let i = a; i <= b; i++) c[i > a ? 'lineTo' : 'moveTo'](...Q(i)); c.stroke(); }; c.save(); c.beginPath(); c.rect(...box); c.clip(); c.lineJoin = 'round'; c.strokeStyle = blue; c.globalAlpha = 0.45; c.lineWidth = 1; draw(back, one.length - 1); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.25; draw(0, back); c.restore(); for (const i of [0]) { c.beginPath(); c.arc(...Q(i), 5, 0, 7); c.fillStyle = ink; c.fill(); }
    // the share that has been home
    const g = [44, 232, w - 56, h - 260], X = (n) => g[0] + (Math.log(n) / Math.log(LONG)) * g[2], Y = (v) => g[1] + (1 - v) * g[3]; say(c, `Share of ${MANY.toLocaleString('en')} walkers that have been home`, 0, 214, { ink: 'ink-2', size: 13 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, `${100 * v}%`, g[0] - 7, Y(v), { align: 'right', size: 11 }); } for (let e = 0; e <= 4; e++) say(c, (10 ** e).toLocaleString('en'), clamp(X(10 ** e), g[0] + 3, w - 24), h - 9, { align: 'center' }); c.strokeStyle = blue; c.lineWidth = 2.75; c.beginPath(); c.moveTo(X(1), Y(0)); let last = 0; for (let i = 0; i <= 300; i++) { const n = LONG ** (i / 300); while (last < times.length && times[last] <= n) last++; c.lineTo(X(n), Y(last / MANY)); } c.stroke();
    c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); if (d < 3) { const F = (memory[d] ??= exact(d, 2500)); c.beginPath(); for (let i = 0; i <= 120; i++) { const n = 2 * 2500 ** (i / 120); c[i ? 'lineTo' : 'moveTo'](X(n), Y(F[Math.floor(n / 2)])); } c.stroke(); } else line(c, [g[0], Y(0.3405)], [g[0] + g[2], Y(0.3405)]); c.setLineDash([]);
    const first = back === one.length - 1 && (one[back][0] || one[back][1] || one[back][2]); out.innerHTML = `${first ? `This walker hasn’t come home in ${SHOWN.toLocaleString('en')} steps.` : `This walker was home again after ${back.toLocaleString('en')} steps.`} After ${LONG.toLocaleString('en')} steps, <b>${num((100 * times.length) / MANY, 1)}%</b> of all have been home. In the long run it will be <b>${d < 3 ? '100%' : '34%'}</b>.`;
  }, () => 400);
  choices($('.seg', fig), String(d), (v) => { d = Number(v); fresh(); }); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', fresh); fresh();
}
