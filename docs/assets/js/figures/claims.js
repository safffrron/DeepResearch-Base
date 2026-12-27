// Two or three people claim different answers. A simulation runs until only one of them is left, if that's possible.

import { $, $$, choices, color, line, motion, num, onCanvas, say } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

const shuffled = (n, r) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const GAMES = {
  stick: { claims: [[1 / 4, '1/4'], [1 / 3, '1/3'], [1 / 2, '1/2']], truth: 1 / 4, view: [0, 0.6], play: (r) => { const a = r(), b = r(), x = Math.min(a, b), y = Math.max(a, b); return Math.max(x, y - x, 1 - y) < 0.5; } },
  doors: { claims: [[1 / 3, '1/3'], [1 / 2, '1/2'], [2 / 3, '2/3']], truth: 2 / 3, view: [0.2, 0.9], play: (r) => { const car = Math.floor(3 * r()), mine = Math.floor(3 * r()), free = [0, 1, 2].filter((d) => d !== car && d !== mine), open = free[Math.floor(r() * free.length)]; return [0, 1, 2].find((d) => d !== mine && d !== open) === car; } },
  letters: { claims: [[44 / 120, '11/30'], [1 / Math.E, '1/e']], truth: 44 / 120, view: [0.33, 0.405], play: (r) => shuffled(5, r).every((v, i) => v !== i) },
};
/** Runs that are enough to tell the answers p and q apart, if one accepts a mistake with the probability d (by Hoeffding's inequality). */
export const enough = (p, q, d = 0.01) => Math.ceil((2 * Math.log(1 / d)) / (p - q) ** 2);
/** The claims that lie within two standard errors of the share h/n. */
export const left = (claims, h, n) => claims.filter(([p]) => Math.abs(h / n - p) <= 2 * Math.sqrt((p * (1 - p)) / n));
const LIMIT = 200000;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [run, again] = $$('.fig-controls > .button', fig), r = randomFrom('claims 3'); let key = 'stick', n = 0, h = 0, way = [], m = { on: false, stop() {}, go() {} }, redraw = () => {};
  const add = (k) => { const g = GAMES[key]; for (let i = 0; i < k; i++) if (g.play(r)) h++; n += k; way.push([n, h / n]); }, clear = () => { n = h = 0; way = []; add(10); };
  clear(); redraw = onCanvas(canvas, (c, w, hh) => {
    const g = GAMES[key], [y0, y1] = g.view, P = plane([44, 20, w - 96, hh - 52], [1, Math.log10(LIMIT), y0, y1]); axes(c, P, { xs: [1, 2, 3, 4, 5], ys: g === GAMES.letters ? [0.34, 0.36, 0.38, 0.4] : [1e-9, 0.2, 0.4, 0.6, 0.8].filter((v) => v >= y0 && v <= y1), fx: (v) => (10 ** v).toLocaleString('en-US'), fy: (v) => num(v, g === GAMES.letters ? 2 : 1) }); say(c, 'runs', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 });
    const alive = left(g.claims, h, n), at = (k, v) => P.at(Math.log10(k), v), clipped = (f) => inside(c, P, f); clipped(() => { c.fillStyle = color('one'); c.globalAlpha = 0.18; c.beginPath(); way.forEach(([k, s]) => c.lineTo(...at(k, s + 2 * Math.sqrt(Math.max(s * (1 - s), 0.02) / k)))); [...way].reverse().forEach(([k, s]) => c.lineTo(...at(k, s - 2 * Math.sqrt(Math.max(s * (1 - s), 0.02) / k)))); c.fill(); c.globalAlpha = 1; });
    g.claims.forEach(([p, name]) => { const on = alive.some(([q]) => q === p), [x, y] = P.at(1, p); c.strokeStyle = color(on ? 'three' : 'ink-3'); c.lineWidth = on ? 2 : 1; c.setLineDash(on ? [] : [4, 5]); line(c, [x, y], [x + P.box[2], y]); c.setLineDash([]); say(c, name, x + P.box[2] + 7, y + (g === GAMES.letters ? (p < 0.367 ? 9 : -9) : 0), { size: 13, weight: on ? 600 : 400, ink: on ? 'three' : 'ink-3' }); }); clipped(() => { c.strokeStyle = color('one'); c.lineWidth = 2; c.beginPath(); way.forEach(([k, s]) => c.lineTo(...at(k, s))); c.stroke(); });
    const names = alive.map(([, t]) => t), list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0], done = n >= LIMIT; out.innerHTML = `After ${n.toLocaleString('en-US')} runs the share is ${num(h / n, 4)}, give or take ${num(2 * Math.sqrt(((h / n) * (1 - h / n)) / n), 4)}. ${names.length === 1 ? `<b>Only ${list} is left.</b>` : names.length ? `${list} are both still possible.${done ? ' To tell them apart safely, one would need about six million runs.' : ''}`.replace('both ', names.length > 2 ? 'all ' : 'both ') : 'No claim fits at the moment. This happens now and then, by bad luck.'}`; run.textContent = m.on ? 'Stop' : done ? 'Once more' : 'Run';
  }, (w) => (w >= 560 ? 270 : 250));
  m = motion(canvas, () => { add(Math.max(1, Math.min(LIMIT - n, Math.round(n * 0.045)))); if (n >= LIMIT) m.stop(); redraw(); }); m.stop();
  choices($('.seg', fig), key, (v) => { key = v; m.stop(); clear(); redraw(); }); run.addEventListener('click', () => { if (m.on) m.stop(); else { if (n >= LIMIT) clear(); m.go(); } redraw(); }); again.addEventListener('click', () => { m.stop(); clear(); redraw(); });
}
