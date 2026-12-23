// A filter slid along a closed row of samples. Waves go through it without changing shape: they are the eigenvectors
// of every such filter, and the curve on the right is the size of its eigenvalues.

import { $, choices, clamp, color, grip, handles, label, num, onCanvas } from '../kit.js';

const FILTERS = { blur: [0.1, 0.2, 0.4, 0.2, 0.1], edge: [0, -0.5, 0, 0.5, 0], sharpen: [0, -0.25, 1, -0.25, 0], shift: [0, 0, 0, 0, 1] }, N = 48, HALF = N / 2;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let taps = [...FILTERS.blur], k = 5, bars = [0, 0, 1, 1], curve = [0, 0, 1, 1];
  /** The eigenvalue for the wave with f cycles, as [real, imaginary]. */
  const eigen = (f) => taps.reduce(([a, b], t, i) => { const p = (-2 * Math.PI * f * (i - 2)) / N; return [a + t * Math.cos(p), b + t * Math.sin(p)]; }, [0, 0]), size = (f) => Math.hypot(...eigen(f));
  const most = () => Math.max(1.2, taps.reduce((s, t) => s + Math.abs(t), 0) * 1.05);
  const barAt = (i, v) => [bars[0] + ((i + 0.5) / 5) * bars[2], bars[1] + bars[3] * (0.5 - v / 2.3)], dotAt = (f) => [curve[0] + (f / HALF) * curve[2], curve[1] + curve[3] * (1 - size(f) / most())];
  const points = [...taps.map((_, i) => ({ name: `Weight ${i + 1} of the filter`, at: () => barAt(i, taps[i]), move(x, y) { taps[i] = clamp((0.5 - (y - bars[1]) / bars[3]) * 2.3, -1, 1); if (Math.abs(taps[i]) < 0.03) taps[i] = 0; redraw(); } })),
    { name: 'The wave', at: () => dotAt(k), move: (x) => { k = clamp(Math.round(((x - curve[0]) / curve[2]) * HALF), 0, HALF); redraw(); } }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, top = 26, each = 132; bars = [4, top, wide ? w * 0.36 : w - 8, each]; curve = wide ? [w * 0.36 + 44, top, w * 0.64 - 58, each] : [8, top + each + 58, w - 16, each];
    const blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong');
    const title = (text, x, y) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, x, y); }, rule = (x, y, l) => { c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); };
    title('The filter', bars[0], 8); rule(bars[0], barAt(0, 0)[1], bars[2]);
    taps.forEach((t, i) => { const [x, y] = barAt(i, t), z = barAt(i, 0)[1]; c.fillStyle = blue; c.globalAlpha = 0.45; c.fillRect(x - 9, Math.min(y, z), 18, Math.abs(y - z)); c.globalAlpha = 1; grip(c, [x, y], blue, points[i].focused); });
    title('How tall each wave comes out', curve[0], curve[1] - 18); rule(curve[0], curve[1] + curve[3], curve[2]); const [, y1] = [0, curve[1] + curve[3] * (1 - 1 / most())]; c.setLineDash([3, 4]); rule(curve[0], y1, curve[2]); c.setLineDash([]);
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); for (let f = 0; f <= HALF; f += 0.25) c[f ? 'lineTo' : 'moveTo'](...dotAt(f)); c.stroke(); for (let f = 0; f <= HALF; f++) { c.beginPath(); c.arc(...dotAt(f), 2.5, 0, 7); c.fillStyle = blue; c.fill(); }
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const f of [0, 6, 12, 18, 24]) c.fillText(String(f), clamp(dotAt(f)[0], 6, w - 9), curve[1] + curve[3] + 14); c.textAlign = 'left'; label(c, '1', curve[0] + 2, y1 - 9);
    grip(c, dotAt(k), amber, points[5].focused);
    // one wave, before and after
    const y0 = curve[1] + curve[3] + 52, H = h - y0 - 6, mid = y0 + H / 2, [re, im] = eigen(k), high = Math.max(1, Math.hypot(re, im)), at = (t, v) => [6 + (t / (N - 1)) * (w - 12), mid - (v / high) * (H / 2 - 5)], before = (t) => Math.cos((2 * Math.PI * k * t) / N), after = (t) => re * Math.cos((2 * Math.PI * k * t) / N) - im * Math.sin((2 * Math.PI * k * t) / N);
    title('One wave, before and after', 4, y0 - 16); rule(6, mid, w - 12);
    for (const [f, tint, wideLine] of [[before, grey, 1.5], [after, amber, 2.25]]) { c.strokeStyle = tint; c.lineWidth = wideLine; c.beginPath(); for (let t = 0; t <= N - 1; t += 0.2) c[t ? 'lineTo' : 'moveTo'](...at(t, f(t))); c.stroke(); for (let t = 0; t < N; t++) { c.beginPath(); c.arc(...at(t, f(t)), tint === grey ? 1.8 : 2.8, 0, 7); c.fillStyle = tint; c.fill(); } }
    const s = Math.hypot(re, im), late = k && s > 0.005 ? ((-Math.atan2(im, re) / (2 * Math.PI)) * N) / k : 0, shift = Math.abs(late) < 0.05 ? '' : ` and ${num(Math.abs(late), 1)} samples ${late > 0 ? 'later' : 'earlier'}`;
    out.innerHTML = `The wave with <b>${k}</b> ${k === 1 ? 'cycle' : 'cycles'} comes out ${s < 0.005 ? 'flat: this filter removes it' : `<b>${num(s)}</b> times as tall${shift}, and still a wave with ${k} ${k === 1 ? 'cycle' : 'cycles'}`}. Its eigenvalue is ${num(re)}${Math.abs(im) < 0.005 ? '' : ` ${im < 0 ? '−' : '+'} ${num(Math.abs(im))}<i>i</i>`}.`;
  }, (w) => (w >= 560 ? 346 : 530));

  handles(canvas, points);
  choices($('.seg', fig), 'blur', (v) => { taps.splice(0, 5, ...FILTERS[v]); redraw(); });
}
