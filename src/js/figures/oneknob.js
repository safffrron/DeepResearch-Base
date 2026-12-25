// Random answers, and two classes with a single parameter: waves learn them by heart, thresholds don't.

import { $, $$, choices, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** Examples at random places, sorted, with coins as answers (not all alike). */
export function examples(n, random) { const x = Array.from({ length: n }, random).sort((a, b) => a - b); let y; do y = x.map(() => (random() < 0.5 ? 1 : 0)); while (n > 1 && y.every((v) => v === y[0])); return { x, y }; }
export const wave = (w, x) => (Math.sin(w * x) > 0 ? 1 : 0), step = (t, x) => (x >= t ? 1 : 0);
export const mistakes = (rule, { x, y }) => x.reduce((s, v, i) => s + (rule(v) !== y[i]), 0);
/** The first of the waves 1, 1.2, 1.4, ... with the fewest mistakes, up to `far`. */
export function search(E, far = 2e5) { let best = { e: Infinity, w: 1 }; for (let w = 1; w < far; w += 0.2) { const e = mistakes((x) => wave(w, x), E); if (e < best.e) { best = { e, w }; if (!e) break; } } return best; }
export function threshold(E) { const cuts = [0, ...E.x.slice(1).map((v, i) => (v + E.x[i]) / 2), 1]; let best = { e: Infinity }; for (const t of cuts) { const e = mistakes((x) => step(t, x), E); if (e < best.e) best = { e, t }; } return best; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [find, again] = $$('.button', fig); let kind = 'wave', n = 7, seed = 4, E = null, w0 = 9, t0 = 0.4, P = null, low = null, ready = false; const TOP = Math.log10(2e5), get = () => (kind === 'wave' ? Math.log10(w0) : t0), rule = (x) => (kind === 'wave' ? wave(w0, x) : step(t0, x));
  const knob = { name: 'Parameter of the rule', at: () => (P ? [P.x(get()), P.y(mistakes(rule, E) / n)] : [-999, -999]), move(px) { const u = P.u(px); if (kind === 'wave') w0 = 10 ** clamp(u, 0, TOP); else t0 = clamp(u, 0, 1); redraw(); } }; let redraw = () => {};
  /** For every column of the picture, the fewest and the most mistakes among some of its waves. */
  const scan = (cols) => { const key = `${cols} ${seed} ${n}`; if (low?.key === key) return low.list; const list = []; for (let i = 0; i < cols; i++) { const a = 10 ** ((TOP * i) / cols), b = 10 ** ((TOP * (i + 1)) / cols), d = Math.max(0.2, (b - a) / 400); let lo = n, hi = 0; for (let w = a; w < b || w === a; w += d) { const e = mistakes((x) => wave(w, x), E); lo = Math.min(lo, e); hi = Math.max(hi, e); } list.push([lo, hi]); } low = { key, list }; return list; };
  const make = () => { E = examples(n, randomFrom(`knob ${seed} ${n}`)); low = null; }; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 40, W = w - X - 12, x = (v) => X + v * W, y1 = 26, y0 = 104; say(c, 'Answers of the rule (the line) and of the coins (the dots)', 8, 8, { size: 11 }); say(c, '1', X - 10, y1, { align: 'right', size: 11 }); say(c, '0', X - 10, y0, { align: 'right', size: 11 });
    c.strokeStyle = color('one'); if (kind === 'step') { c.lineWidth = 2.5; c.beginPath(); c.moveTo(x(0), y0); c.lineTo(x(t0), y0); c.lineTo(x(t0), y1); c.lineTo(x(1), y1); c.stroke(); } else if (w0 < 700) { c.lineWidth = w0 > 200 ? 0.8 : 1.75; c.beginPath(); const k = Math.min(9000, Math.max(300, Math.ceil(w0 * 9))); for (let i = 0; i <= k; i++) c.lineTo(x(i / k), (y0 + y1) / 2 - ((y0 - y1) / 2) * Math.sin((w0 * i) / k)); c.stroke(); } else { c.globalAlpha = 0.2; c.fillStyle = color('one'); c.fillRect(X, y1, W, y0 - y1); c.globalAlpha = 1; say(c, `${Math.round(w0 / 2 / Math.PI).toLocaleString('en-US')} waves, too many to draw`, X + W / 2, (y0 + y1) / 2, { align: 'center', size: 12, ink: 'ink-2' }); }
    E.x.forEach((v, i) => { const good = rule(v) === E.y[i]; c.beginPath(); c.arc(x(v), E.y[i] ? y1 : y0, 5.5, 0, 7); c.fillStyle = color(good ? 'three' : 'four'); c.fill(); });
    const top = y0 + 50; P = plane([X, top, W, h - top - 40], kind === 'wave' ? [0, TOP, 0, 1] : [0, 1, 0, 1]); axes(c, P, { xs: kind === 'wave' ? [0, 1, 2, 3, 4, 5] : [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1], fx: kind === 'wave' ? (v) => (10 ** v).toLocaleString('en-US') : (v) => String(v), fy: (v) => `${100 * v}%` }); say(c, 'Error on the examples', 8, top - 15, { size: 11 }); say(c, kind === 'wave' ? 'Parameter ω' : 'Threshold', w - 12, h - 8, { align: 'right', size: 11 });
    if (kind === 'wave') { const cols = Math.floor(W / 2), S = scan(cols); c.fillStyle = color('two'); S.forEach(([lo, hi], i) => { c.globalAlpha = 0.45; c.fillRect(X + (i * W) / cols, P.y(hi / n) - 1, W / cols + 0.3, P.y(lo / n) - P.y(hi / n) + 2); }); c.globalAlpha = 1; } else { c.strokeStyle = color('two'); c.lineWidth = 2; c.beginPath(); const cuts = [0, ...E.x, 1]; for (let i = 0; i + 1 < cuts.length; i++) { const e = mistakes((u) => step((cuts[i] + cuts[i + 1]) / 2, u), E) / n; c.lineTo(P.x(cuts[i]), P.y(e)); c.lineTo(P.x(cuts[i + 1]), P.y(e)); } c.stroke(); }
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [X, P.y(0.5)], [X + W, P.y(0.5)]); c.setLineDash([]); c.beginPath(); c.arc(...knob.at(), knob.focused ? 10 : 8, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.stroke();
    const e = mistakes(rule, E); out.innerHTML = `${kind === 'wave' ? `With ω = ${w0 < 100 ? num(w0, 1) : Math.round(w0).toLocaleString('en-US')}` : `With the threshold ${num(t0, 2)}`} the rule is wrong for <b>${e} of ${n}</b> examples. On new ones it is wrong half of the time, like every rule here.${e === 0 ? ' It has learned the coins by heart.' : ''}`;
  }, (w) => (w >= 560 ? 370 : 360));
  handles(canvas, [knob]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) { make(); redraw(); } }); find.addEventListener('click', () => { if (kind === 'wave') w0 = search(E).w; else t0 = threshold(E).t; redraw(); }); again.addEventListener('click', () => { seed++; make(); redraw(); }); make(); ready = true; redraw();
}
