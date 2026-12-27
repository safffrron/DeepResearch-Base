// A building with 100 floors and a few eggs: the best plan, floor by floor, and how many throws it needs for every possible answer.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';

export const FLOORS = 100;
/** How many floors one can search with e eggs and k throws. */
export const reach = (e, k) => { let s = 0, b = 1; for (let i = 1; i <= Math.min(e, k); i++) { b = (b * (k - i + 1)) / i; s += b; } return s; };
export const worst = (e, floors = FLOORS) => { let k = 0; while (reach(e, k) < floors) k++; return k; };
/** All throws [floor, did it survive] of the best plan if `safe` is the highest safe floor. */
export function plan(e, safe, floors = FLOORS) {
  const T = []; let lo = 0, hi = floors, k = worst(e, floors);
  while (lo < hi) { const x = Math.min(hi, lo + reach(e - 1, k - 1) + 1), ok = x <= safe; T.push([x, ok]); k--; if (ok) lo = x; else { hi = x - 1; e--; } }
  return T;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let e = 2, safe = 68, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const T = plan(e, safe), K = worst(e), X = 34, W = w - X - 12, Y = 14, H = 176, px = (i) => X + ((i + 0.5) * W) / K, py = (f) => Y + H * (1 - f / FLOORS); let lo = 0, hi = FLOORS;
    for (const v of [0, 20, 40, 60, 80, 100]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, py(v)], [X + W, py(v)]); say(c, String(v), X - 6, py(v), { align: 'right', size: 11 }); } say(c, 'Floor', X + 4, Y - 6, { size: 11 });
    const cell = W / K; T.forEach(([x, ok], i) => { c.fillStyle = color('one'); c.globalAlpha = 0.13; c.fillRect(X + i * cell, py(hi), cell, Math.max(2, py(lo) - py(hi))); c.globalAlpha = 1; if (ok) lo = x; else hi = x - 1; }); c.fillStyle = color('one'); c.globalAlpha = 0.13; c.fillRect(X + T.length * cell, py(hi) - 1, W - T.length * cell, 2); c.globalAlpha = 1;
    c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, [X, py(safe)], [X + W, py(safe)]); c.setLineDash([]);
    T.forEach(([x, ok], i) => { const r = Math.min(7, Math.max(2.5, cell * 0.28)); c.fillStyle = color(ok ? 'three' : 'four'); c.beginPath(); c.ellipse(px(i), py(x), r * 0.82, r, 0, 0, 7); c.fill(); if (cell > 26) say(c, String(x), px(i), py(x) - 14, { align: 'center', size: 11, ink: 'ink-strong', weight: 600 }); if (!ok) { c.strokeStyle = color('panel'); c.lineWidth = 1.5; line(c, [px(i) - r * 0.5, py(x) - r * 0.2], [px(i), py(x) + r * 0.3]); line(c, [px(i), py(x) + r * 0.3], [px(i) + r * 0.45, py(x) - r * 0.3]); } });
    for (let i = 1; i <= K; i += K > 20 ? 20 : 1) say(c, String(i), px(i - 1), Y + H + 13, { align: 'center', size: 11 }); say(c, 'Throw', X + W, Y + H + 28, { align: 'right', size: 11 });
    const y0 = h - 20, L = 62, u = W / (FLOORS + 1); say(c, 'Throws needed for each highest safe floor', X, y0 - L - 12, { size: 11 }); let sum = 0; for (let s = 0; s <= FLOORS; s++) { const t = plan(e, s).length; sum += t; c.fillStyle = color(s === safe ? 'two' : 'one'); c.globalAlpha = s === safe ? 1 : 0.6; c.fillRect(X + s * u, y0 - (L * t) / K, Math.max(1, u - 0.8), (L * t) / K); c.globalAlpha = 1; } for (const s of [0, 25, 50, 75, 100]) say(c, String(s), X + (s + 0.5) * u, y0 + 12, { align: 'center', size: 11 }); say(c, String(K), X - 6, y0 - L, { align: 'right', size: 11 });
    const broken = T.filter((t) => !t[1]).length; out.innerHTML = `Here the plan finds floor ${safe} with <b>${T.length} throw${T.length === 1 ? '' : 's'}</b> and ${broken === 0 ? 'no broken egg' : broken === 1 ? 'one broken egg' : `${broken} broken eggs`}. With ${e === 1 ? 'one egg' : `${e} eggs`} it never needs more than <b>${K}</b>, and ${(sum / (FLOORS + 1)).toFixed(1)} on average.`;
  }, () => 330);
  slider(S[0], (v) => { e = v; if (ready) redraw(); }, (v) => String(v)); slider(S[1], (v) => { safe = v; if (ready) redraw(); }, (v) => String(v)); ready = true; redraw();
}
