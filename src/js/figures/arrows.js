// A function between two small sets, as arrows whose ends can be moved.

import { $, arrow, clamp, color, grip, handles, onCanvas, say, slider } from '../kit.js';

export const choose = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };
/** How many functions there are from m to n elements: all, the injective and the surjective ones. */
export const counts = (m, n) => { let inj = 1; for (let i = 0; i < m; i++) inj *= Math.max(0, n - i); let sur = 0; for (let j = 0; j <= n; j++) sur += (-1) ** j * choose(n, j) * (n - j) ** m; return { all: n ** m, inj, sur }; };
export const kind = (f, n) => ({ inj: new Set(f).size === f.length, sur: new Set(f).size === n });
const MAX = 6, NAME = 'abcdef';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let m = 4, n = 4, f = [0, 2, 2, 3, 1, 0], size = [400, 300], ready = false;
  const X = (side) => size[0] / 2 + (side ? 1 : -1) * Math.min(size[0] * 0.33, 190), Y = (i, k) => 24 + (i + 0.5) * ((size[1] - 40) / k), end = (i) => [X(1) - 15, Y(f[i], n) + 4 * (f.slice(0, m).filter((v, j) => v === f[i] && j < i).length - (f.slice(0, m).filter((v) => v === f[i]).length - 1) / 2)];
  const points = Array.from({ length: MAX }, (_, i) => ({ name: `Arrow from ${NAME[i]}`, at: () => (i < m ? end(i) : [-999, -999]), move: (x, y) => { if (i >= m) return; const j = clamp(Math.round((y - 24) / ((size[1] - 40) / n) - 0.5), 0, n - 1), now = end(i)[1]; f[i] = Math.abs(y - now) < 9 && y !== now ? clamp(f[i] + Math.sign(y - now), 0, n - 1) : j; redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    size = [w, h]; const ink = color('ink-strong'), blue = color('one'), amber = color('two'), panel = color('panel'), F = f.slice(0, m); for (let j = 0; j < n; j++) { const k = F.filter((v) => v === j).length; c.beginPath(); c.arc(X(1), Y(j, n), 11, 0, 7); c.fillStyle = k ? blue : panel; c.globalAlpha = 1; c.fill(); c.strokeStyle = blue; c.lineWidth = 1.75; c.stroke(); say(c, String(j + 1), X(1), Y(j, n) + 0.5, { align: 'center', ink: k ? 'panel' : 'ink-2', size: 12, weight: 500 }); say(c, w < 560 ? `\u00d7 ${k}` : k === 1 ? 'one arrow' : k ? `${k} arrows` : 'none', X(1) + 18, Y(j, n), { size: 12, ink: k === 1 ? 'ink-3' : 'ink-2' }); }
    F.forEach((_, i) => { const p = [X(0), Y(i, m)], e = end(i); arrow(c, [p[0] + 13, p[1]], e, ink, { width: 1.75 }); c.beginPath(); c.arc(...p, 11, 0, 7); c.fillStyle = amber; c.fill(); say(c, NAME[i], p[0], p[1], { align: 'center', ink: 'panel', size: 13, weight: 500 }); if (points[i].focused) grip(c, e, ink, true); }); say(c, 'A', X(0), 10, { align: 'center', ink: 'ink-2', size: 13 }); say(c, 'B', X(1), 10, { align: 'center', ink: 'ink-2', size: 13 });
    const k = kind(F, n), N = counts(m, n), both = m === n ? N.inj : 0, w1 = k.inj && k.sur ? '<b>Bijective</b>, so it can be undone.' : k.inj ? '<b>Injective</b>, but not surjective.' : k.sur ? '<b>Surjective</b>, but not injective.' : 'Neither injective nor surjective.'; out.innerHTML = `${w1} Of all ${n}<sup>${m}</sup> = ${N.all.toLocaleString('en')} functions, ${N.inj.toLocaleString('en')} are injective, ${N.sur.toLocaleString('en')} surjective and ${both.toLocaleString('en')} bijective.`;
  }, () => 290);
  handles(canvas, points); const grips = [...fig.querySelectorAll('.grip')], tidy = () => grips.forEach((b) => { const i = NAME.indexOf(b.getAttribute('aria-label')[11]); b.hidden = i >= m; }), fit = () => { f = f.map((v) => Math.min(v, n - 1)); tidy(); redraw(); };
  slider(A, (v) => { m = v; if (ready) fit(); }); slider(B, (v) => { n = v; if (ready) fit(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { f = f.map(() => Math.floor(n * Math.random())); redraw(); }); ready = true; fit();
}
