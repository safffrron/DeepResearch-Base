// Difference-in-differences. The path that a group would have taken is copied from the other group.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { mean } from '../chance.js';

const M = 8, START = 4, HI = 14;
export const DATA = { treated: [8.4, 8.0, 8.9, 8.6, 11.2, 11.6, 11.1, 12.0], other: [4.2, 3.9, 4.7, 4.5, 5.1, 5.6, 5.2, 5.9] };
/** What the treated group would have done after the start, if both had kept their distance, or their ratio. */
export function without(treated, other, scale) { const a = treated.slice(0, START), b = other.slice(0, START); if (scale === 'level') { const d = mean(a) - mean(b); return other.map((v) => v + d); } const d = mean(a.map(Math.log)) - mean(b.map(Math.log)); return other.map((v) => v * Math.exp(d)); }
/** The estimate: the average gap after the start, as a difference or as a ratio. */
export function effect(treated, other, scale) { const w = without(treated, other, scale), i = [4, 5, 6, 7]; return scale === 'level' ? mean(i.map((k) => treated[k] - w[k])) : Math.exp(mean(i.map((k) => Math.log(treated[k] / w[k])))); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let scale = 'level', drift = 0, g = [0, 0, 1, 1]; const D = { treated: [...DATA.treated], other: [...DATA.other] }, X = (i) => g[0] + ((i + 0.5) / M) * g[2], Y = (v) => g[1] + (1 - v / HI) * g[3], T = () => D.treated.map((v, i) => clamp(v + drift * i, 0.4, HI));
  const points = ['treated', 'other'].flatMap((k) => D[k].map((_, i) => ({ name: `${k === 'treated' ? 'Office with the assistant' : 'Other office'}, month ${i + 1}`, k, at: () => [X(i), Y(k === 'treated' ? T()[i] : D.other[i])], move(_x, y) { const v = clamp((1 - (y - g[1]) / g[3]) * HI, 0.5, HI - 0.3); D[k][i] = k === 'treated' ? v - drift * i : v; redraw(); } })));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [24, 10, w - 34, h - 40]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), t = T(), W = without(t, D.other, scale), e = effect(t, D.other, scale), way = (v, a, b) => { c.beginPath(); for (let i = a; i < b; i++) c[i > a ? 'lineTo' : 'moveTo'](X(i), Y(v[i])); c.stroke(); };
    c.lineWidth = 1; for (let v = 0; v <= HI; v += 2) { c.strokeStyle = soft; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, String(v), g[0] - 7, Y(v), { align: 'right', size: 11 }); } c.fillStyle = amber; c.globalAlpha = 0.07; c.fillRect((X(3) + X(4)) / 2, g[1], g[0] + g[2] - (X(3) + X(4)) / 2, g[3]); c.globalAlpha = 1; for (let i = 0; i < M; i++) say(c, String(i + 1), X(i), h - 20, { align: 'center' }); say(c, 'month', g[0] + g[2], h - 6, { align: 'right' });
    c.lineJoin = 'round'; c.strokeStyle = blue; c.lineWidth = 2.5; way(D.other, 0, M); c.strokeStyle = amber; way(t, 0, M); c.strokeStyle = ink; c.lineWidth = 2; c.setLineDash([6, 5]); way(W, 0, M); c.setLineDash([]); c.lineWidth = 1.5; c.globalAlpha = 0.6; for (let i = START; i < M; i++) line(c, [X(i), Y(W[i])], [X(i), Y(t[i])]); c.globalAlpha = 1; for (const p of points) grip(c, p.at(), p.k === 'treated' ? amber : blue, p.focused);
    const a = [0, 1, 2, 3].map((i) => (scale === 'level' ? t[i] - W[i] : Math.log(t[i] / W[i]))), slope = a.reduce((s, v, i) => s + v * (i - 1.5), 0) / 5, bad = Math.abs(slope) > (scale === 'level' ? 0.14 : 0.02); out.innerHTML = scale === 'level' ? `Compared with the dashed line, the assistant is worth <b>${num(e)}</b> documents. ${bad ? 'But the two offices were already drifting apart before the start.' : 'Before the start, the two offices moved together.'}` : `Compared with the dashed line, the office finishes <b>${num(100 * (e - 1), 0)}%</b> ${e >= 1 ? 'more' : 'less'}, or ${num(mean([4, 5, 6, 7].map((i) => t[i] - W[i])))} documents. ${bad ? 'But the ratio was already changing before the start.' : 'Before the start, the ratio was stable.'}`;
  }, (w) => (w >= 560 ? 340 : 310));
  handles(canvas, points); choices($('.seg', fig), scale, (v) => { scale = v; redraw(); }); slider($('.slider', fig), (v) => { drift = v / 100; redraw(); }, (v) => num(v / 100));
}
