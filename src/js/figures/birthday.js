// People come in one by one, each with a random birthday, until two of them share one.

import { $, color, line, num, onCanvas, say, still } from '../kit.js';
import { boxes, mean } from '../chance.js';

const DAYS = 365, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MOST = 70;
const date = (d) => { let m = 0; while (d >= LENGTHS[m]) d -= LENGTHS[m++]; return `${d + 1} ${MONTHS[m]}`; };
/** The chance that two of n people share a birthday. */
export const chance = (n) => { let p = 1; for (let i = 1; i < n; i++) p *= 1 - i / DAYS; return 1 - p; };
export const party = () => { const seen = new Set(); let n = 0; for (;;) { n++; const d = Math.floor(Math.random() * DAYS); if (seen.has(d)) return n; seen.add(d); } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, until, many, again] = fig.querySelectorAll('.button');
  let days = [], hit = -1, stops = [], timer = 0;
  const enter = () => { const d = Math.floor(Math.random() * DAYS); if (hit < 0 && days.includes(d)) hit = d; days.push(d); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, size = wide ? Math.min(h, w * 0.44) : Math.min(w, 300), R = size / 2 - 26, o = [wide ? size / 2 : w / 2, size / 2], n = days.length, at = (d, r) => { const t = (d / DAYS) * 2 * Math.PI - Math.PI / 2; return [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t)]; };
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), rose = color('four');
    c.strokeStyle = soft; c.lineWidth = 9; c.beginPath(); c.arc(...o, R, 0, 7); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; let day = 0; LENGTHS.forEach((l, m) => { line(c, at(day, R - 8), at(day, R + 8)); const [x, y] = at(day + l / 2, R + 17); say(c, MONTHS[m][0], x, y, { align: 'center' }); day += l; });
    const count = new Map(); days.forEach((d) => { const k = count.get(d) ?? 0; count.set(d, k + 1); c.beginPath(); c.arc(...at(d, R - k * 11), d === hit ? 5.5 : 4, 0, 7); c.fillStyle = count.get(d) > 1 || d === hit ? rose : blue; c.fill(); });
    if (hit >= 0) { c.strokeStyle = rose; c.lineWidth = 1.5; line(c, at(hit, 46), at(hit, R - 20)); }
    say(c, String(n), o[0], o[1] - 6, { align: 'center', ink: 'ink-strong', size: 34, weight: 500 }); say(c, n === 1 ? 'person' : 'people', o[0], o[1] + 20, { align: 'center' });
    // the chance of a match, and the parties so far
    const gx = wide ? size + 66 : 38, gy = wide ? 40 : size + 40, gw = w - gx - 8, gh = (wide ? h : size + 250) - gy - 34, X = (k) => gx + (k / MOST) * gw, Y = (v) => gy + (1 - v) * gh;
    say(c, 'Chance that two of them match', gx - 34, gy - 22, { ink: 'ink-2', size: 13 }); c.lineWidth = 1; for (const v of [0, 0.5, 1]) { c.strokeStyle = v ? soft : grey; line(c, [gx, Y(v)], [gx + gw, Y(v)]); say(c, `${100 * v}%`, gx - 7, Y(v), { align: 'right' }); } for (const k of [10, 23, 40]) say(c, String(k), X(k), gy + gh + 16, { align: 'center', ink: k === 23 ? 'ink-strong' : 'ink-3', weight: k === 23 ? 500 : 400 }); say(c, 'people', gx + gw, gy + gh + 16, { align: 'right' });
    if (stops.length) { const bars = boxes(stops, 0, MOST + 5, (MOST + 5) / 5), top = Math.max(...bars); bars.forEach((v, i) => { if (!v) return; c.fillStyle = amber; c.globalAlpha = 0.35; c.fillRect(X(5 * i) + 1, Y((0.42 * v) / top), Math.min((5 / MOST) * gw - 2, gx + gw - X(5 * i)), Y(0) - Y((0.42 * v) / top)); c.globalAlpha = 1; }); }
    c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let k = 1; k <= MOST; k++) c[k > 1 ? 'lineTo' : 'moveTo'](X(k), Y(chance(k))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [X(23), Y(chance(23))], [X(23), Y(0)]); c.setLineDash([]);
    if (n) { c.beginPath(); c.arc(X(Math.min(n, MOST)), Y(chance(Math.min(n, MOST))), 5.5, 0, 7); c.fillStyle = ink; c.fill(); }
    const pct = (v) => `${num(100 * v, v > 0.995 ? 1 : 0)}%`;
    out.innerHTML = `${!n ? (stops.length ? '' : 'The room is empty.') : hit >= 0 ? `Two of the ${n} people were born on <b>${date(hit)}</b>. By now the chance of a match was ${pct(chance(n))}.` : `No match among ${n} ${n === 1 ? 'person' : 'people'}. The chance of one was ${pct(chance(n))}.`}${stops.length ? ` In ${stops.length} parties it took <b>${num(mean(stops), 1)}</b> people on average, and ${stops.filter((v) => v <= 23).length} of them needed 23 or fewer.` : ''}`;
  }, (w) => (w >= 560 ? 320 : 300 + 216 + 36));

  const stop = () => { clearInterval(timer); timer = 0; };
  one.addEventListener('click', () => { stop(); enter(); redraw(); });
  until.addEventListener('click', () => { stop(); if (hit >= 0) { days = []; hit = -1; } if (still.matches) { while (hit < 0) enter(); redraw(); } else timer = setInterval(() => { enter(); redraw(); if (hit >= 0) stop(); }, 60); });
  many.addEventListener('click', () => { stop(); for (let i = 0; i < 100; i++) stops.push(party()); redraw(); }); again.addEventListener('click', () => { stop(); days = []; stops = []; hit = -1; redraw(); });
}
