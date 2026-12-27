// Snowflakes in the order in which they fall: a star likes to be followed by a star, and so they come in groups.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const share = (p, q) => q / (1 - p + q);
/** n flakes, true for a star. After a star comes a star with p, and after another flake with q. The first one is random. */
export function snow(n, p, q, random = Math.random) { const s = [random() < share(p, q)]; while (s.length < n) s.push(random() < (s[s.length - 1] ? p : q)); return s; }
/** The lengths of the groups of stars. */
export const groups = (s) => { const g = []; s.forEach((v, i) => { if (v) { if (i && s[i - 1]) g[g.length - 1]++; else g.push(1); } }); return g; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let p = 0.6, q = 0.1, seed = 1, s = [], stars = 0, all = 0, ready = false, redraw = () => {};
  const fresh = () => { s = snow(400, p, q, randomFrom(`snow ${seed} ${p} ${q}`)); stars += s.filter(Boolean).length; all += 400; }, reset = () => { stars = all = 0; fresh(); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = w >= 560 ? 50 : 25, u = (w - 8) / cols; s.forEach((v, i) => { const x = 4 + ((i % cols) + 0.5) * u, y = 8 + (Math.floor(i / cols) + 0.5) * u; if (v) { c.strokeStyle = color('two'); c.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3 + Math.PI / 2, r = u * 0.44; line(c, [x - r * Math.cos(a), y - r * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]); } } else { c.fillStyle = color('ink-3'); c.globalAlpha = 0.45; c.beginPath(); c.arc(x, y, u * 0.17, 0, 7); c.fill(); c.globalAlpha = 1; } });
    const y = 8 + (400 / cols) * u + 40, W = w - 60, x = share(p, q); say(c, `Share of the stars among ${all.toLocaleString('en-US')} flakes`, 4, y - 14, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(4, y, W, 18); c.fillStyle = color('two'); c.fillRect(4, y, (W * stars) / all, 18); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [4 + W * x, y - 4], [4 + W * x, y + 22]); say(c, `${((100 * stars) / all).toFixed(1)}%`, W + 12, y + 9.5, { size: 12, weight: 500, ink: 'ink-strong' });
    const g = groups(s), m = g.length ? g.reduce((a, b) => a + b, 0) / g.length : 0; out.innerHTML = `In theory <b>${(100 * x).toFixed(1)}%</b> of the flakes are stars, and a group has <b>${num(1 / (1 - p))}</b> stars on average. In this snow there are ${g.length} group${g.length === 1 ? '' : 's'} with ${num(m)} each. If the same share of stars fell independently, it would be ${num(1 / (1 - x))}.`;
  }, (w) => { const cols = w >= 560 ? 50 : 25; return 8 + (400 / cols) * ((w - 8) / cols) + 40 + 28; });
  slider(S[0], (v) => { p = v / 100; if (ready) { reset(); redraw(); } }, (v) => `${v}% stars`); slider(S[1], (v) => { q = v / 100; if (ready) { reset(); redraw(); } }, (v) => `${v}% stars`); $$('.fig-controls > .button', fig)[0].addEventListener('click', () => { seed++; fresh(); redraw(); }); ready = true; redraw();
}
