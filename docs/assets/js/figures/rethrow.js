// A die that may be thrown again: which numbers one keeps in each throw, computed from the last throw back to the first.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** What the game is worth with 0, 1, 2, ..., n throws left. */
export function worth(n) { const v = [0]; for (let k = 1; k <= n; k++) { let s = 0; for (let x = 1; x <= 6; x++) s += Math.max(x, v[k - 1]); v.push(s / 6); } return v; }
/** One play with the best rule: all throws, the last one is the one that is kept. */
export function play(n, random = Math.random) { const v = worth(n), t = []; for (let left = n; ; left--) { const x = 1 + Math.floor(random() * 6); t.push(x); if (left === 1 || x >= v[left - 1]) return t; } }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = $$('.fig-controls > .button', fig); let n = 2, V = worth(2), now = null, all = 0, sum = 0, ready = false, redraw = () => {};
  const add = (g) => { now = play(n, g); all++; sum += now[now.length - 1]; }, reset = () => { V = worth(n); all = sum = 0; add(randomFrom(`rethrow ${n} 2`)); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 58, u = Math.min(74, (w - X - 6) / n), s = Math.min(30, u - 4), Y = 34; for (let i = 0; i < n; i++) { const left = n - i, cx = X + (i + 0.5) * u, rest = V[left - 1]; say(c, String(i + 1), cx, 14, { align: 'center', size: 12, weight: 500, ink: i < now.length ? 'ink-strong' : 'ink-3' }); for (let x = 6; x >= 1; x--) { const y = Y + (6 - x) * (s + 3), keep = left === 1 || x >= rest, hit = now[i] === x; c.fillStyle = color(keep ? 'one' : 'panel-2'); c.globalAlpha = keep && !hit ? 0.55 : 1; c.beginPath(); c.roundRect(cx - s / 2, y, s, s, 5); c.fill(); c.globalAlpha = 1; if (hit) { c.strokeStyle = color('two'); c.lineWidth = 3.5; c.stroke(); } say(c, String(x), cx, y + s / 2 + 0.5, { align: 'center', size: Math.min(14, s * 0.55), weight: 600, ink: keep ? 'panel' : 'ink-2' }); } const y = Y + 6 * (s + 3) + 14; say(c, left === 1 ? '0' : num(rest), cx, y, { align: 'center', size: Math.min(13, u * 0.36), weight: 500, ink: 'ink-strong' }); }
    say(c, 'Throw', 4, 14, { size: 12 }); say(c, 'The rest', 4, Y + 6 * (s + 3) + 7, { size: 11 }); say(c, 'is worth', 4, Y + 6 * (s + 3) + 21, { size: 11 }); const last = now[now.length - 1], y = h - 24, W = w - 112; c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 16); c.fillStyle = color('three'); c.fillRect(X, y, (W * (sum / all - 1)) / 5, 16); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const q = X + (W * (V[n] - 1)) / 5; line(c, [q, y - 4], [q, y + 20]); say(c, 'Mean', 4, y + 8, { size: 12 }); say(c, num(sum / all), X + W + 8, y + 8.5, { size: 13, weight: 500, ink: 'ink-strong' });
    out.innerHTML = `${now.length === 1 ? 'You keep the first throw' : `You throw ${now.join(', ')} and keep the last one`}, <b>${last} euro${last === 1 ? '' : 's'}</b>. With ${n} throw${n === 1 ? '' : 's'} the game is worth <b>${num(V[n])}</b> on average.${all > 1 ? ` Your ${all.toLocaleString('en-US')} games brought ${num(sum / all)}.` : ''}`;
  }, (w) => { const s = Math.min(30, Math.min(74, (w - 64) / n) - 4); return 34 + 6 * (s + 3) + 28 + 44; });
  slider($('.slider', fig), (v) => { n = v; if (ready) { reset(); redraw(); } }, String); one.addEventListener('click', () => { add(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) add(); redraw(); }); ready = true; redraw();
}
