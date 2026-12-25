// A small network that looks through a window of 17 x 17 pixels: window by window, or over the whole sea at once.

import { $, $$, choices, color, grip, handles, onCanvas, say } from '../kit.js';
import { drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { WINDOW } from '../sight-sea.js';
import { logistic, throughWindow, unpack, windowCost } from '../vision.js';

export const LOOK = 17, PLACES = 8;
/** Cuts a window out of the sea. */
export function cut(rgb, a, b) { const x = new Float32Array(3 * LOOK * LOOK); for (let q = 0; q < 3; q++) for (let j = 0; j < LOOK; j++) for (let i = 0; i < LOOK; i++) x[(q * LOOK + j) * LOOK + i] = rgb[(q * SIDE + b + j) * SIDE + a + i]; return x; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), W = unpack(WINDOW); let kind = 'one', seed = 3, S, map, known, at = [3, 3], V = [4, 22, 280], redraw = () => {};
  const visit = () => { const i = at[1] * PLACES + at[0]; if (known[i] === null) known[i] = logistic(throughWindow(W, cut(S.rgb, 4 * at[0], 4 * at[1]), LOOK, LOOK).z[0]); }, fresh = () => { S = paintSea(randomSea(randomFrom(`window ${seed}`), { boats: 4, buoys: 2, rocks: 2, crests: 2 })); map = Array.from(throughWindow(W, S.rgb, SIDE, SIDE).z, logistic); known = new Array(64).fill(null); visit(); }; fresh();
  const fit = (v) => Math.min(PLACES - 1, Math.max(0, v)), point = { name: 'Window', at: () => [V[0] + ((4 * at[0] + 8.5) * V[2]) / SIDE, V[1] + ((4 * at[1] + 8.5) * V[2]) / SIDE], move(px, py) { const u = ((px - V[0]) * SIDE) / V[2] - 8.5, v = ((py - V[1]) * SIDE) / V[2] - 8.5, go = (q, old) => (Math.abs(q - 4 * old) < 0.3 ? old : point.focused && Math.abs(q - 4 * old) < 4 ? old + Math.sign(q - 4 * old) : Math.round(q / 4)); at = [fit(go(u, at[0])), fit(go(v, at[1]))]; if (kind === 'one') visit(); redraw(); } };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 300 : 250, X = wide ? 4 : (w - Z) / 2, u = Z / SIDE; V = [X, 22, Z]; say(c, 'The sea, and the window', wide ? X : 8, 10, { size: 11 }); drawPlanes(c, S.rgb, SIDE, X, 22, Z); c.strokeStyle = 'rgba(20,20,30,.6)'; c.lineWidth = 5; c.strokeRect(X + 4 * at[0] * u, 22 + 4 * at[1] * u, 17 * u, 17 * u); c.strokeStyle = '#ffd34d'; c.lineWidth = 2.5; c.strokeRect(X + 4 * at[0] * u, 22 + 4 * at[1] * u, 17 * u, 17 * u); grip(c, point.at(), color('two'), point.focused);
    const M = wide ? 300 : 200, mx = wide ? w - M - 4 : (w - M) / 2, my = wide ? 22 : Z + 56, s = M / PLACES; say(c, wide ? 'Is there a boat in the middle of the window? (in percent)' : 'A boat in the middle of the window? (percent)', wide ? mx : 8, my - 12, { size: 11 }); for (let i = 0; i < 64; i++) { const p = kind === 'all' ? map[i] : known[i], a = mx + (i % 8) * s, b = my + Math.floor(i / 8) * s; c.fillStyle = color('panel-2'); c.fillRect(a, b, s - 2, s - 2); if (p === null) continue; c.fillStyle = color('one'); c.globalAlpha = 0.08 + 0.92 * p; c.fillRect(a, b, s - 2, s - 2); c.globalAlpha = 1; say(c, `${Math.round(100 * p)}`, a + s / 2 - 1, b + s / 2, { align: 'center', size: wide ? 12 : 11, ink: p > 0.5 ? 'panel' : 'ink-3' }); } c.strokeStyle = color('two'); c.lineWidth = 3; c.strokeRect(mx + at[0] * s - 1, my + at[1] * s - 1, s, s);
    const n = known.filter((v) => v !== null).length, one = windowCost(LOOK, LOOK), all = windowCost(SIDE, SIDE); out.innerHTML = kind === 'all' ? `One run over the whole sea gives all 64 answers, with <b>${all.toLocaleString('en-US')}</b> multiplications. Window by window it would be ${(64 * one).toLocaleString('en-US')}, so ${(64 * one / all).toFixed(1)} times as many, for exactly the same numbers.` : `You have looked through <b>${n} of 64</b> windows, with ${one.toLocaleString('en-US')} multiplications each. That is ${(n * one).toLocaleString('en-US')} so far.${n * one > all ? ' By now a single run over the whole sea would have been cheaper.' : ''}`;
  }, (w) => (w >= 560 ? 328 : 514));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); redraw();
}
