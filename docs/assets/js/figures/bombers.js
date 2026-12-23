// The hits on the planes that come back. Where there are few of them, a hit is deadly.

import { $, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { mean } from '../chance.js';

/** For each part: its share of the area, and the chance to survive a hit there. From the example of Mangel and Samaniego. */
export const PARTS = [['Engines', 0.269, 0.59], ['Fuselage', 0.346, 0.94], ['Fuel system', 0.154, 0.975], ['Everything else', 0.231, 0.939]];
const RATE = 1.1, ellipse = (x, y, a, b) => (r) => { const t = 2 * Math.PI * r(), s = Math.sqrt(r()); return [x + a * s * Math.cos(t), y + b * s * Math.sin(t)]; }, among = (...f) => (r) => f[Math.floor(f.length * r())](r), box = (x0, x1, y0, y1) => (r) => [x0 + (x1 - x0) * r(), y0 + (y1 - y0) * r()], both = (f) => (r) => { const [x, y] = f(r); return [r() < 0.5 ? x : -x, y]; };
/** A random place on each part, on a plane that is 2 wide and 1.6 long, with its nose up. */
const PLACE = [among(both(ellipse(0.32, -0.2, 0.062, 0.13)), both(ellipse(0.6, -0.13, 0.055, 0.115))), ellipse(0, 0, 0.085, 0.72), both(box(0.12, 0.72, -0.05, 0.05)), among(both(box(0.74, 0.96, -0.02, 0.09)), both(box(0.06, 0.34, 0.58, 0.68)), both(box(0.12, 0.7, 0.07, 0.115)))];
/** One plane: its hits as [part, x, y], and whether it comes back. The first fatal hit ends the flight. */
export function flight(random = Math.random) { const hits = []; let left = Math.exp(-RATE), p = left, k = 0, u = random(); while (u > p && k < 12) { k++; left *= RATE / k; p += left; } for (let i = 0; i < k; i++) { let v = random(), part = 0; while (part < 3 && v > PARTS[part][1]) { v -= PARTS[part][1]; part++; } hits.push([part, ...PLACE[part](random)]); if (random() > PARTS[part][2]) return { hits, home: false }; } return { hits, home: true }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more, lost, again] = fig.querySelectorAll('.fig-controls > .button');
  let planes = [], open = false; const add = (k) => { for (let i = 0; i < k; i++) planes.push(flight()); planes = planes.slice(-2000); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), rose = color('four'), S = wide ? Math.min(h / 1.62, w * 0.27) : w * 0.44, x0 = wide ? S + 10 : w / 2, y0 = wide ? h / 2 : S * 0.8, X = (x) => x0 + x * S, Y = (y) => y0 + y * S, home = planes.filter((p) => p.home), gone = planes.filter((p) => !p.home);
    // the plane from above
    c.fillStyle = soft; c.strokeStyle = grey; c.lineWidth = 1.25; c.lineJoin = 'round'; const poly = (P) => { c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.closePath(); c.fill(); c.stroke(); }, oval = (x, y, a, b) => { c.beginPath(); c.ellipse(X(x), Y(y), a * S, b * S, 0, 0, 7); c.fill(); c.stroke(); }; poly([[-0.98, 0.02], [-0.1, -0.09], [0.1, -0.09], [0.98, 0.02], [0.98, 0.1], [0.1, 0.15], [-0.1, 0.15], [-0.98, 0.1]]); poly([[-0.36, 0.6], [-0.05, 0.54], [0.05, 0.54], [0.36, 0.6], [0.36, 0.69], [-0.36, 0.69]]); for (const s of [-1, 1]) { oval(s * 0.32, -0.2, 0.066, 0.135); oval(s * 0.6, -0.13, 0.059, 0.12); } oval(0, 0, 0.09, 0.74); c.beginPath(); c.ellipse(X(0), Y(-0.52), 0.05 * S, 0.085 * S, 0, 0, 7); c.stroke();
    for (const [list, k, r] of [[home, blue, 2.1], [open ? gone : [], rose, 2.4]]) { c.fillStyle = k; c.globalAlpha = 0.85; for (const p of list) for (const [, x, y] of p.hits) { c.beginPath(); c.arc(X(x), Y(y), r, 0, 7); c.fill(); } } c.globalAlpha = 1;
    // hits that were expected from the area, and hits that were seen
    const hits = home.flatMap((p) => p.hits), n = hits.length, seen = PARTS.map((_, i) => hits.filter((q) => q[0] === i).length), dead = PARTS.map((_, i) => gone.flatMap((p) => p.hits).filter((q) => q[0] === i).length), r = wide ? [x0 + S + 34, 14, w - x0 - S - 46, h - 40] : [10, S * 1.6 + 22, w - 20, h - S * 1.6 - 44], row = r[3] / 4, top = Math.max(...PARTS.map((p, i) => Math.max(p[1] * n, seen[i] + (open ? dead[i] : 0))), 1), L = (v) => r[0] + (v / top) * (r[2] - 34);
    PARTS.forEach(([name, share], i) => { const y = r[1] + i * row; say(c, name, r[0], y + 7, { ink: 'ink-2', size: 13 }); c.fillStyle = grey; c.globalAlpha = 0.45; c.fillRect(r[0], y + 19, L(share * n) - r[0], 9); c.globalAlpha = 1; c.fillStyle = blue; c.fillRect(r[0], y + 31, L(seen[i]) - r[0], 11); if (open) { c.fillStyle = rose; c.fillRect(L(seen[i]) + 1, y + 31, L(dead[i]) - r[0], 11); } say(c, String(Math.round(share * n)), L(share * n) + 6, y + 23, { size: 11 }); say(c, open ? `${seen[i]} + ${dead[i]}` : String(seen[i]), L(seen[i] + (open ? dead[i] : 0)) + 7, y + 37, { size: 11, ink: 'ink-strong' }); }); say(c, 'grey: expected from the area', r[0], h - 8, { size: 12 });
    lost.textContent = open ? 'Hide the lost ones' : 'Show the lost ones'; const q = n ? (seen[0] / n / PARTS[0][1]) : 0; out.innerHTML = planes.length ? `${home.length} of ${planes.length.toLocaleString('en')} planes have come back, with ${n} hits. The engines have <b>${seen[0]}</b> of them. From their area one expects <b>${Math.round(PARTS[0][1] * n)}</b>.${open ? ` The ${gone.length} lost planes have ${dead.reduce((a, b) => a + b, 0)} hits, and ${dead[0]} of these are in the engines.` : ' Where are the others?'}` : 'No plane has started yet.';
  }, (w) => (w >= 560 ? 330 : Math.round(w * 0.44 * 1.6 + 280)));
  more.addEventListener('click', () => add(100)); lost.addEventListener('click', () => { open = !open; redraw(); }); again.addEventListener('click', () => { planes = []; add(100); }); add(300);
}
