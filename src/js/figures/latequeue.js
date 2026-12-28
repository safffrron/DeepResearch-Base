// A server can answer 100 requests in a second. For ten seconds far more come in. Everybody waits for at most one second, but the server doesn't know who has left.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const CAN = 100, PATIENCE = 1, SECONDS = 40, RUSH = [5, 15], CALM = 0.8;
/** For each second the answers that came in time, those that came too late, and the requests that were refused at once. And the queue after each second. `places` is how many may wait. */
export function run(rush, places = Infinity, seed = 1) {
  const R = randomFrom(`rush ${seed}`), good = Array(SECONDS).fill(0), late = Array(SECONDS).fill(0), no = Array(SECONDS).fill(0), long = []; let free = 0, t = 0, s = 0; const ends = []; // ends: when the ones in the queue are done
  const until = (T) => { while (ends.length && ends[0][1] <= T) { const [came, end] = ends.shift(), k = Math.floor(end); if (k < SECONDS) (end - came <= PATIENCE ? good : late)[k]++; } };
  while (t < SECONDS) { const rate = CAN * (t >= RUSH[0] && t < RUSH[1] ? rush : CALM); t += -Math.log(1 - R()) / rate; while (s < SECONDS && s + 1 <= t) { until(s + 1); long.push(ends.length); s++; } if (t >= SECONDS) break; until(t); if (ends.length > places) { no[Math.floor(t)]++; continue; } free = Math.max(free, t) + 1 / CAN; ends.push([t, free]); }
  return { good, late, no, long };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), P = [10, 25, 50, 90, 200, 500, Infinity]; let rush = 1.6, k = 6, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const Q = run(rush, P[k]), a = (w - 34) / SECONDS, x = (s) => 34 + s * a, y0 = 30, H = 116, top = Math.max(120, ...Q.good.map((g, i) => g + Q.late[i] + Q.no[i])), y = (n) => y0 + H - (n / top) * H; let X = 0; [['three', 'in time'], ['four', 'too late'], ['ink-3', 'refused at once']].forEach(([ink, t]) => { c.fillStyle = color(ink); c.fillRect(X, 4, 12, 12); X += 18 + say(c, t, X + 17, 10.5, { size: 12 }) + 14; });
    if (w >= 560) say(c, 'requests in each second', w, 10.5, { align: 'right', size: 12 }); c.fillStyle = color('two'); c.globalAlpha = 0.13; c.fillRect(x(RUSH[0]), y0, (RUSH[1] - RUSH[0]) * a, H + 100); c.globalAlpha = 1; c.strokeStyle = color('panel-2'); c.lineWidth = 1; for (const n of [0, 100]) { line(c, [34, y(n)], [w, y(n)]); say(c, n, 28, y(n), { align: 'right', size: 11 }); }
    for (let s = 0; s < SECONDS; s++) { let b = 0; for (const [l, ink] of [[Q.good, 'three'], [Q.late, 'four'], [Q.no, 'ink-3']]) { c.fillStyle = color(ink); c.globalAlpha = ink === 'ink-3' ? 0.4 : 0.9; c.fillRect(x(s), y(b + l[s]), a - 1, y(b) - y(b + l[s])); b += l[s]; } } c.globalAlpha = 1; say(c, 'rush', x((RUSH[0] + RUSH[1]) / 2), y0 + H + 14, { align: 'center', size: 12, weight: 600, ink: 'ink-strong' });
    const y1 = y0 + H + 40, h = 52, most = Math.max(100, ...Q.long); say(c, 'requests in the queue', 34, y1 - 8, { size: 12 }); c.fillStyle = color('one'); Q.long.forEach((n, s) => c.fillRect(x(s), y1 + 6 + h * (1 - n / most), a - 1, (h * n) / most)); say(c, most.toLocaleString('en-US'), 28, y1 + 10, { align: 'right', size: 11 }); say(c, 0, 28, y1 + 4 + h, { align: 'right', size: 11 }); [0, 10, 20, 30].forEach((s) => say(c, `${s} s`, x(s), y1 + h + 18, { size: 11 }));
    const sum = (l) => l.reduce((p, q) => p + q, 0), g = sum(Q.good), l = sum(Q.late); let back = SECONDS; while (back > 0 && Q.good[back - 1] >= Q.late[back - 1]) back--; out.innerHTML = `${g.toLocaleString('en-US')} answers came in time, and <b>${l.toLocaleString('en-US')} came too late</b>, when nobody was waiting any more. ${l < 50 ? 'Whoever is refused knows it at once, and the server never works in vain.' : back > RUSH[1] ? `The rush is over at second ${RUSH[1]}, but the server works in vain ${back >= SECONDS ? 'until the end' : `until second ${back}`}.` : ''}`;
  }, () => 30 + 116 + 40 + 52 + 26);
  slider(S[0], (v) => { rush = v / 100; if (ready) redraw(); }, (v) => `${v} a second`); slider(S[1], (v) => { k = v; if (ready) redraw(); }, (v) => (P[v] === Infinity ? 'no limit' : String(P[v]))); ready = true; redraw();
}
