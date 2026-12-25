// A gardener learns between which temperatures a seed sprouts: the smallest interval that contains all days on which it did.

import { $, $$, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { bell, boxes } from '../chance.js';
import { randomFrom } from '../maze.js';

export const FROM = 13, TO = 25, HOT = 35;
/** Densities of the temperature between 0 and 35 degrees, up to a factor. */
export const CLIMATES = { even: () => 1, cool: (x) => Math.exp(-x / 9), two: (x) => 0.12 + bell((x - 9) / 3.2) + bell((x - 27) / 3) };
const M = 1400;
/** The share of days up to each temperature, as a table, and its reverse. */
export function climate(kind) { const F = new Float64Array(M + 1); for (let i = 0; i < M; i++) F[i + 1] = F[i] + CLIMATES[kind]((HOT * (i + 0.5)) / M); for (let i = 0; i <= M; i++) F[i] /= F[M]; const below = (x) => { const u = (x / HOT) * M, i = Math.min(M - 1, Math.floor(u)); return F[i] + (u - i) * (F[i + 1] - F[i]); }; const day = (q) => { let a = 0, b = M; while (b - a > 1) { const m = (a + b) >> 1; if (F[m] <= q) a = m; else b = m; } return (HOT * (a + (q - F[a]) / (F[b] - F[a]))) / M; }; return { below, day }; }
/** The learned interval (null if nothing sprouted) and the share of days on which it is wrong. */
export function learn(days, C) { const good = days.filter((x) => x >= FROM && x <= TO), all = C.below(TO) - C.below(FROM); if (!good.length) return { a: null, b: null, error: all }; const a = Math.min(...good), b = Math.max(...good); return { a, b, error: all - (C.below(b) - C.below(a)) }; }
export const promise = (n, delta = 0.05) => Math.min(1, (2 / n) * Math.log(2 / delta));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'even', n = 12, seed = 5, C = climate('even'), errors = [], days = [], ready = false, redraw = () => {};
  const many = () => { C = climate(kind); const g = randomFrom(`gardeners ${kind} ${n}`); errors = Array.from({ length: 2000 }, () => learn(Array.from({ length: n }, () => C.day(g())), C).error); }, sow = () => { const g = randomFrom(`year ${seed}`); days = Array.from({ length: n }, () => C.day(g())); }; many(); sow();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 26, W = w - X - 14, x = (t) => X + (t / HOT) * W, top = 16, L = learn(days, C), dens = CLIMATES[kind], most = Math.max(...Array.from({ length: 71 }, (_, i) => dens(i / 2))); say(c, 'How common each temperature is', X, 8, { size: 11 }); c.fillStyle = color('ink-3'); c.globalAlpha = 0.22; c.beginPath(); c.moveTo(x(0), top + 52); for (let i = 0; i <= 140; i++) c.lineTo(x(i / 4), top + 52 - (40 * dens(i / 4)) / most); c.lineTo(x(HOT), top + 52); c.fill(); c.globalAlpha = 1;
    days.forEach((t, i) => { c.beginPath(); c.arc(x(t), top + 66 + ((i * 5) % 7) * 3, 4.5, 0, 7); const y = t >= FROM && t <= TO; c.fillStyle = y ? color('three') : color('panel'); c.fill(); c.strokeStyle = y ? color('three') : color('ink-3'); c.lineWidth = 1.75; c.stroke(); }); const y1 = top + 102, y2 = top + 120, bar = (a, b, y, ink) => { c.fillStyle = color(ink); c.fillRect(x(a), y, x(b) - x(a), 9); };
    bar(FROM, TO, y1, 'three'); if (L.a === null) bar(FROM, TO, y2, 'four'); else { bar(FROM, L.a, y2, 'four'); bar(L.b, TO, y2, 'four'); bar(L.a, L.b, y2, 'one'); } say(c, 'the truth', x(TO) + 8, y1 + 5, { size: 11, ink: 'three' }); say(c, 'the gardener', x(TO) + 8, y2 + 5, { size: 11, ink: 'one' }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [x(0), y2 + 18], [x(HOT), y2 + 18]); for (const t of [0, 5, 10, 15, 20, 25, 30, 35]) say(c, `${t}°`, x(t), y2 + 29, { align: 'center', size: 11 });
    const eps = promise(n), all = C.below(TO) - C.below(FROM), hi = Math.min(1, Math.max(eps * 1.12, all * 1.05)), P = plane([X, y2 + 70, W, h - y2 - 104], [0, hi, 0, 1]), bins = 48, B = boxes(errors, 0, hi, bins), tall = Math.max(...B); axes(c, P, { xs: [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1].filter((v) => v <= hi && (hi < 0.35 || v !== 0.05)), fx: (v) => `${Math.round(100 * v)}%` }); say(c, 'Errors of 2,000 gardeners', X, y2 + 56, { size: 11 });
    c.fillStyle = color('four'); c.globalAlpha = 0.6; B.forEach((b, i) => { if (b) c.fillRect(P.x((i * hi) / bins) + 0.5, P.y(b / tall), P.box[2] / bins - 1, P.y(0) - P.y(b / tall)); }); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.setLineDash([5, 4]); if (eps <= hi) line(c, [P.x(eps), P.box[1] - 4], [P.x(eps), P.y(0)]); c.setLineDash([]); say(c, 'promise', P.x(Math.min(eps, hi)) - 6, P.box[1] + 4, { align: 'right', size: 12, ink: 'ink-2' });
    const s = [...errors].sort((a, b) => a - b), q95 = s[Math.floor(0.95 * s.length)]; out.innerHTML = `${days.filter((t) => t >= FROM && t <= TO).length} of ${n} seeds sprouted. The rule of the gardener is wrong on <b>${num(100 * L.error, 1)}%</b> of all days. The theorem promises at most <b>${num(100 * eps, 0)}%</b> with 95% probability. In truth 95% of the gardeners stay below ${num(100 * q95, 0)}%.`;
  }, (w) => (w >= 560 ? 370 : 370));
  choices($('.seg', fig), kind, (v) => { kind = v; many(); sow(); redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) { many(); sow(); redraw(); } }); $$('.button', fig)[0].addEventListener('click', () => { seed++; sow(); redraw(); }); many(); sow(); ready = true; redraw();
}
