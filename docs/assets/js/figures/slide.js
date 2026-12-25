// One filter that slides over the sea: the nine pixels below it, the nine weights, and the picture that comes out.

import { $, $$, choices, color, grip, handles, num, onCanvas, rgb, say } from '../kit.js';
import { drawPlane, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { correlate } from '../vision.js';

export const FILTERS = { blur: { w: [1, 1, 1, 1, 1, 1, 1, 1, 1], by: 9 }, upright: { w: [-1, 0, 1, -2, 0, 2, -1, 0, 1], by: 1 }, level: { w: [-1, -2, -1, 0, 0, 0, 1, 2, 1], by: 1 }, spots: { w: [-1, -1, -1, -1, 8, -1, -1, -1, -1], by: 1 }, sharpen: { w: [0, -1, 0, -1, 5, -1, 0, -1, 0], by: 1 } };
export const turned = (w) => [...w].reverse();
export const grey = (rgb3) => Float32Array.from({ length: SIDE * SIDE }, (_, i) => Math.min(1, 1.5 * (0.4 * rgb3[i] + 0.4 * rgb3[SIDE * SIDE + i] + 0.2 * rgb3[2 * SIDE * SIDE + i])));
/** What the filter makes of the picture, without padding. */
export const filtered = (x, w, by) => correlate(x, [1, SIDE, SIDE], w.map((v) => v / by), null, { out: 1, k: 3 }).x;
export const nextWeight = (v) => (v >= 9 ? -4 : v + 1);
const M = SIDE - 2;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'upright', w = [...FILTERS.upright.w], by = 1, seed = 4, at = [25, 26], pick = 4, focus = false, V = null, x, y, redraw = () => {};
  const look = () => { x = grey(paintSea(randomSea(randomFrom(`sea ${seed}`))).rgb); run(); }, run = () => { y = filtered(x, w, by); }; look();
  const point = { name: 'Window', at: () => (V ? [V.x + ((at[0] + 1.5) * V.z) / SIDE, V.y + ((at[1] + 1.5) * V.z) / SIDE] : [0, 0]), move(px, py) { const fit = (v) => Math.min(M - 1, Math.max(0, Math.round((v * SIDE) / V.z - 1.5))); at = [fit(px - V.x), fit(py - V.y)]; redraw(); } };
  redraw = onCanvas(canvas, (c, W, h) => {
    const wide = W >= 560, z = wide ? 224 : (W - 14) / 2, s = wide ? 32 : 29, X2 = W - z - (wide ? 4 : 2), p = rgb('panel'), k = rgb('ink-strong'); V = { x: wide ? 4 : 2, y: 24, z }; const g = new Float32Array(3 * SIDE * SIDE); for (let q = 0; q < 3; q++) g.set(x, q * SIDE * SIDE); say(c, 'The sea', V.x, 11, { size: 11 }); drawPlanes(c, g, SIDE, V.x, V.y, z);
    const sum = w.reduce((a, b) => a + b, 0) / by, cell = z / SIDE, u = X2 + cell, v = V.y + cell, zz = z - 2 * cell; say(c, 'The new picture', X2, 11, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(X2, V.y, z, z);
    if (Math.abs(sum) > 0.2) { const t = new Float32Array(3 * M * M); for (let i = 0; i < M * M; i++) t[i] = t[M * M + i] = t[2 * M * M + i] = Math.min(1, Math.max(0, y[i] / sum)); drawPlanes(c, t, M, u, v, zz); } else drawPlane(c, y, [M, M], u, v, zz, zz, { ink: rgb('one'), other: rgb('two'), paper: p, top: Math.max(0.6, ...y) * 0.75 });
    c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.strokeRect(V.x + at[0] * cell, V.y + at[1] * cell, 3 * cell, 3 * cell); c.strokeStyle = color('four'); c.lineWidth = 2; c.strokeRect(V.x + at[0] * cell, V.y + at[1] * cell, 3 * cell, 3 * cell); if (point.focused) grip(c, point.at(), color('four'), true); c.strokeStyle = color('four'); c.strokeRect(u + at[0] * cell - 1.5, v + at[1] * cell - 1.5, cell + 3, cell + 3);
    const ax = wide ? W / 2 - 1.5 * s : 8, ay = wide ? 34 : V.y + z + 34, bx = wide ? ax : W / 2 - 1.5 * s + 4, b0 = wide ? ay + 3 * s + 30 : ay; V.f = [bx, b0, s]; say(c, 'Nine pixels', ax, ay - 11, { size: 11 }); say(c, by === 1 ? 'Weights' : `Weights (: ${by})`, bx, b0 - 11, { size: 11 });
    for (let i = 0; i < 9; i++) { const q = x[(at[1] + Math.floor(i / 3)) * SIDE + at[0] + (i % 3)], cx = i % 3, cy = Math.floor(i / 3), l = Math.round(255 * q); c.fillStyle = `rgb(${l},${l},${l})`; c.fillRect(ax + cx * s, ay + cy * s, s - 1.5, s - 1.5); c.fillStyle = q > 0.55 ? '#1b1b1f' : '#fff'; c.font = '500 11px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.toFixed(2).replace(/^0/, ''), ax + (cx + 0.5) * s - 1, ay + (cy + 0.5) * s);
      const f = w[i]; c.fillStyle = color(f > 0 ? 'one' : f < 0 ? 'two' : 'panel-2'); c.globalAlpha = f ? Math.min(1, 0.22 + Math.abs(f) / 8) : 0.6; c.fillRect(bx + cx * s, b0 + cy * s, s - 1.5, s - 1.5); c.globalAlpha = 1; say(c, String(f).replace('-', '−'), bx + (cx + 0.5) * s - 1, b0 + (cy + 0.5) * s, { align: 'center', size: 13, weight: 500, ink: 'ink-strong' }); if (focus && i === pick) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(bx + cx * s, b0 + cy * s, s - 1.5, s - 1.5); } }
    const here = y[at[1] * M + at[0]]; if (wide) say(c, `Sum: ${num(here)}`, W / 2, b0 + 3 * s + 18, { align: 'center', size: 14, weight: 500, ink: 'ink-strong' }); else { say(c, 'Sum', bx + 3 * s + 16, b0 - 11, { size: 11 }); say(c, num(here), bx + 3 * s + 16, b0 + 1.5 * s, { size: 17, weight: 500, ink: 'ink-strong' }); }
    const same = w.every((v2, i) => v2 === w[8 - i]), anti = w.every((v2, i) => v2 === -w[8 - i]); out.innerHTML = `The nine products add up to <b>${num(here)}</b>, and this is one pixel of the new picture. ${Math.abs(sum) < 1e-9 ? 'The weights add up to 0. So even areas give 0, and only changes are left' : `The weights add up to ${num(sum, 1)}, so even areas stay even`}. ${same ? 'Turned by 180°, the filter would be the same.' : anti ? 'Turned by 180°, the filter would only change its sign.' : 'Turned by 180°, it would be another filter.'}`;
  }, (W) => (W >= 560 ? 288 : (W - 14) / 2 + 158));
  const cellAt = (e) => { const r = canvas.getBoundingClientRect(), [bx, b0, s] = V.f, i = Math.floor((e.clientX - r.left - bx) / s), j = Math.floor((e.clientY - r.top - b0) / s); return i >= 0 && i < 3 && j >= 0 && j < 3 ? 3 * j + i : -1; }, change = (i, v) => { w[i] = v; run(); redraw(); };
  canvas.addEventListener('pointerdown', (e) => { const i = cellAt(e); if (i >= 0) { e.preventDefault(); change(i, nextWeight(w[i])); } }); handles(canvas, [point]); canvas.addEventListener('pointermove', (e) => { if (cellAt(e) >= 0) canvas.style.cursor = 'pointer'; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Weights of the filter. Use the arrow keys to choose one, and Enter to change it.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!d) return; e.preventDefault(); pick = (pick + d + 9) % 9; redraw(); }); b.addEventListener('click', () => change(pick, nextWeight(w[pick]))); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  choices($('.seg', fig), kind, (v) => { kind = v; ({ by } = FILTERS[v]); w = [...FILTERS[v].w]; run(); redraw(); }); const [turn, other] = $$('.fig-controls > .button', fig); turn.addEventListener('click', () => { w = turned(w); run(); redraw(); }); other.addEventListener('click', () => { seed++; look(); redraw(); }); redraw();
}
