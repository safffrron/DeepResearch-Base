// What a neuron can see: the square of its receptive field on the sea, and the influence of the pixels in it as a cloud of dots.

import { $, choices, onCanvas, printDots, say, slider } from '../kit.js';
import { drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { grain } from '../grain.js';
import { randomFrom } from '../maze.js';
import { fieldOf, influence } from '../vision.js';

/** The layers as [filter, stride, dilation]. */
export const layersOf = (kind, L) => Array.from({ length: L }, (_, l) => (kind === 'stride' ? [3, l % 2 ? 2 : 1, 1] : kind === 'dilated' ? [3, 1, 2 ** l] : [3, 1, 1]));
/** The width of the middle strip that holds at least the share q of the influence. */
export function strip(p, q = 0.95) { const m = (p.length - 1) / 2; let s = p[Math.round(m)], r = 0; while (s < q - 1e-12 && r < m) { r++; s += p[m - r] + p[m + r]; } return 2 * r + 1; }
export const LONGEST = 17;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'plain', L = 5, dots = null, ready = false, redraw = () => {}; const sea = { ...randomSea(randomFrom('far 3'), { boats: 0, buoys: 3, rocks: 1, crests: 3 }), boats: [{ x: 24, y: 24, long: 16.5, wide: 0.4, turn: -0.5, paint: 3, wake: 0.9 }, { x: 9, y: 37, long: 8, wide: 0.42, turn: 0.7, paint: 1, wake: 0 }, { x: 38, y: 9, long: 9, wide: 0.42, turn: 2.2, paint: 0, wake: 0.6 }] }, S = paintSea(sea);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 330 : w - 4, X = wide ? 4 : 2, s = Z / SIDE, F = fieldOf(layersOf(kind, L)), { r } = F[L - 1], p = influence(layersOf(kind, L)), m = (p.length - 1) / 2, top = Math.max(...p), mid = 24.5; drawPlanes(c, S.rgb, SIDE, X, 4, Z); c.save(); c.beginPath(); c.rect(X, 4, Z, Z); c.clip();
    if (dots) { const at = (v) => { const q = Math.round(v * SIDE - mid + m); return q >= 0 && q < p.length ? p[q] / top : 0; }; printDots(c, dots, [X, 4, Z, Z], (u, v) => [0.9 * Math.sqrt(at(u) * at(v)) * Math.sqrt(at(u) * at(v)), 0], [[255, 255, 255]], 2); }
    c.strokeStyle = 'rgba(20,20,30,.65)'; c.lineWidth = 5; c.strokeRect(X + (mid - r / 2) * s, 4 + (mid - r / 2) * s, r * s, r * s); c.strokeStyle = '#ffd34d'; c.lineWidth = 2.5; c.strokeRect(X + (mid - r / 2) * s, 4 + (mid - r / 2) * s, r * s, r * s); c.restore();
    const bx = wide ? Z + 44 : 36, by = wide ? 34 : Z + 44, bw = w - bx - 14, bh = wide ? 200 : 120, grid = Array.from({ length: 12 }, (_, l) => { const a = layersOf(kind, l + 1); return [fieldOf(a)[l].r, strip(influence(a))]; }), most = kind === 'plain' ? 26 : 64; say(c, wide ? 'Pixels in a row, after so many layers' : 'Pixels in a row, after so many layers', bx - 28, by - 18, { size: 11 }); const css = getComputedStyle(document.documentElement), ink = (n) => css.getPropertyValue(`--${n}`).trim(), bar = bw / 12;
    for (const v of kind === 'plain' ? [0, 10, 20] : [0, 20, 40, 60]) { const y = by + bh * (1 - v / most); c.strokeStyle = ink(v ? 'panel-2' : 'ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + bw, y); c.stroke(); say(c, String(v), bx - 6, y, { align: 'right', size: 11 }); }
    grid.forEach(([a, b], l) => { const x = bx + l * bar + 2; c.globalAlpha = l + 1 === L ? 1 : 0.45; for (const [v, k] of [[a, 'two'], [b, 'one']]) { const t = (bh * Math.min(v, most)) / most; c.fillStyle = ink(k); c.fillRect(x + (k === 'one' ? (bar - 4) / 2 : 0), by + bh - t, (bar - 4) / 2, t); } c.globalAlpha = 1; if (wide || l % 2) say(c, String(l + 1), x + (bar - 4) / 2, by + bh + 12, { align: 'center', size: 11 }); }); const ly = by + bh + 34; c.fillStyle = ink('two'); c.fillRect(bx, ly - 5, 11, 11); say(c, 'field', bx + 17, ly, { ink: 'ink-2' }); c.fillStyle = ink('one'); c.fillRect(bx + 62, ly - 5, 11, 11); say(c, '95% of the influence', bx + 79, ly, { ink: 'ink-2' });
    out.innerHTML = `After ${L} layer${L > 1 ? 's' : ''}, the neuron sees <b>${r.toLocaleString('en-US')} pixels</b> in each direction${r > SIDE ? ', more than the picture has' : ''}. But 95% of the influence comes from a strip that is only <b>${strip(p).toLocaleString('en-US')} pixels</b> wide. The longest boat has ${LONGEST} pixels. ${r < LONGEST ? 'It doesn’t fit in.' : strip(p) < LONGEST ? 'It fits in, but its ends hardly count.' : 'It fits in well.'}`;
  }, (w) => (w >= 560 ? 338 : w + 212));
  slider($('.slider', fig), (v) => { L = v; if (ready) redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); grain().then((g) => { dots = g; redraw(); }); ready = true; redraw();
}
