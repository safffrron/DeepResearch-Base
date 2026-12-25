// Which pixels of a row the outputs of a convolution use, for every size, stride, padding and dilation.

import { $, color, handles, line, onCanvas, say, slider } from '../kit.js';
import { sizeAfter } from '../vision.js';

/** The places that every output uses (padding has numbers below 0 or from n on), and the pixels that nobody sees. */
export function footprint(n, k, s, p, d) { const m = Math.max(0, sizeAfter(n, k, s, p, d)), at = Array.from({ length: m }, (_, i) => Array.from({ length: k }, (__, a) => i * s - p + a * d)), seen = new Set(at.flat()); return { m, at, unseen: Array.from({ length: n }, (_, i) => i).filter((i) => !seen.has(i)) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = [...fig.querySelectorAll('.slider')], v = [12, 3, 2, 1, 1]; let pick = 0, ready = false, redraw = () => {}, G = null;
  const point = { name: 'Chosen output', at: () => (G && G.F.m ? [G.top(pick), 40] : [-999, -999]), move(px) { if (!G || !G.F.m) return; let best = 0; for (let i = 0; i < G.F.m; i++) if (Math.abs(G.top(i) - px) < Math.abs(G.top(best) - px)) best = i; const way = Math.sign(px - G.top(pick)); pick = best !== pick || !point.focused ? best : Math.min(G.F.m - 1, Math.max(0, pick + (Math.abs(px - G.top(pick)) > 2 ? way : 0))); redraw(); } };
  redraw = onCanvas(canvas, (c, w, h) => {
    const [n, k, s, p, d] = v, F = footprint(n, k, s, p, d), cell = Math.min(38, (w - 16) / (n + 2 * p)), X = (w - cell * (n + 2 * p)) / 2, low = h - 58, mid = (i) => X + (i + p + 0.5) * cell, top = (i) => X + (i * s + (d * (k - 1)) / 2 + 0.5) * cell, big = Math.min(24, cell * 0.8); pick = Math.min(pick, Math.max(0, F.m - 1)); G = { F, top };
    say(c, 'Outputs', 8, 11, { size: 11 }); say(c, 'Pixels, and zeros at the ends', 8, h - 12, { size: 11 }); const mine = new Set(F.m ? F.at[pick] : []);
    F.at.forEach((a, i) => { if (i === pick) return; c.strokeStyle = color('panel-2'); c.lineWidth = 1; for (const q of a) line(c, [top(i), 40], [mid(q), low]); }); if (F.m) { c.strokeStyle = color('one'); c.lineWidth = 2.5; for (const q of F.at[pick]) line(c, [top(pick), 40], [mid(q), low]); }
    for (let i = -p; i < n + p; i++) { const a = X + (i + p) * cell + 1.5, z = cell - 3, pad = i < 0 || i >= n, blind = !pad && F.unseen.includes(i); c.beginPath(); c.roundRect(a, low - z / 2, z, z, 3); c.fillStyle = mine.has(i) ? color('one') : blind ? color('four') : pad ? color('panel') : color('ink-3'); c.globalAlpha = mine.has(i) || pad ? 1 : blind ? 0.9 : 0.45; c.fill(); c.globalAlpha = 1; if (pad) { c.strokeStyle = color(mine.has(i) ? 'one' : 'ink-3'); c.lineWidth = 1.25; c.setLineDash([3, 2]); c.stroke(); c.setLineDash([]); if (z > 11) say(c, '0', a + z / 2, low + 0.5, { align: 'center', size: 11, ink: mine.has(i) ? 'panel' : 'ink-3' }); } }
    for (let i = 0; i < F.m; i++) { c.beginPath(); c.roundRect(top(i) - big / 2, 40 - big / 2, big, big, 3); c.fillStyle = color(i === pick ? 'one' : 'two'); c.fill(); } if (F.m && point.focused) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(top(pick) - big / 2 - 4, 40 - big / 2 - 4, big + 8, big + 8); }
    const inner = `${n} + 2 · ${p} − ${d} · (${k} − 1) − 1`, D = d * (k - 1) + 1, cut = F.m ? n + 2 * p - ((F.m - 1) * s + D) : 0;
    out.innerHTML = F.m ? `⌊(${inner}) / ${s}⌋ + 1 = <b>${F.m} output${F.m > 1 ? 's' : ''}</b>. The filter covers ${D} pixel${D > 1 ? 's' : ''} from its first to its last weight. ${F.unseen.length ? `${F.unseen.length} pixel${F.unseen.length > 1 ? 's are' : ' is'} never seen (rose).` : F.m === n ? 'The size stays the same.' : 'Every pixel is seen.'}${cut ? ` At the right end ${cut} place${cut > 1 ? 's are' : ' is'} left over.` : ''}` : `The filter covers ${D} pixels, and there are only ${n + 2 * p} places. It doesn’t fit.`;
  }, (w) => (w >= 560 ? 210 : 190));
  handles(canvas, [point]); S.forEach((e, i) => slider(e, (q) => { v[i] = q; if (ready) redraw(); })); ready = true; redraw();
}
