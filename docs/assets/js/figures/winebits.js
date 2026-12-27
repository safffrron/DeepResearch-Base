// Which strips get a drop from which bottle, and how the black strips spell the number of the poisoned one. With one round of tests or with two.

import { $, choices, color, night, onCanvas, picks, say } from '../kit.js';

export const PLANS = { one: { base: 2, strips: 5 }, two: { base: 3, strips: 3 } };
/** The digits of a number in the base b, the lowest first. With one round a 1 means a drop. With two rounds the digit is the day of the drop, and 0 means none. */
export const digits = (n, b, k) => Array.from({ length: k }, (_, j) => Math.floor(n / b ** j) % b);
export const read = (d, b) => d.reduce((s, v, j) => s + v * b ** j, 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let mode = 'one', bad = 13, spots = [], redraw = () => {};
  const chosen = picks(canvas, 'A bottle, to make it the poisoned one', () => spots, (i) => { bad = i; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const { base, strips } = PLANS[mode], n = base ** strips, wide = w >= 560, X = wide ? 58 : 34, R = wide ? 62 : 34, u = (w - X - R) / n, top = 46, H = Math.min(34, (h - top - 34) / strips), D = digits(bad, base, strips); spots = [];
    c.fillStyle = color('four'); c.globalAlpha = 0.16; c.fillRect(X + bad * u, 4, u, top + strips * H + 2); c.globalAlpha = 1;
    for (let i = 0; i < n; i++) { const x = X + (i + 0.5) * u, b = Math.min(7, u * 0.36); c.fillStyle = color(i === bad ? 'four' : 'three'); c.beginPath(); c.roundRect(x - b, 20, 2 * b, 20, 2); c.fill(); c.fillRect(x - b * 0.42, 12, b * 0.84, 9); spots.push([X + i * u, 4, u, top + strips * H, i]); if (i % (wide ? 4 : 8) === 0 || i === n - 1) say(c, String(i), x, top + strips * H + 12, { align: 'center', size: 10.5 }); }
    for (let j = 0; j < strips; j++) {
      const y = top + (j + 0.5) * H, hit = D[j]; say(c, wide ? `Strip ${j + 1}` : String(j + 1), 2, y, { size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(X, y - H * 0.34, n * u, H * 0.68);
      for (let i = 0; i < n; i++) { const d = digits(i, base, strips)[j], x = X + (i + 0.5) * u; if (!d) continue; if (base === 2) { c.fillStyle = color(i === bad ? 'four' : 'ink-3'); c.beginPath(); c.arc(x, y, Math.min(4.5, u * 0.3), 0, 7); c.fill(); } else say(c, String(d), x, y + 0.5, { align: 'center', size: Math.min(13, u * 0.9), weight: i === bad ? 700 : 400, ink: i === bad ? 'four' : 'ink-2' }); }
      const x = w - R + 8; c.fillStyle = color(!hit === night() ? 'ink-strong' : 'panel'); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.roundRect(x, y - 9, 18, 18, 4); c.fill(); c.stroke(); if (base === 3 && hit) say(c, String(hit), x + 9, y + 0.5, { align: 'center', size: 12, weight: 600, ink: night() ? 'ink-strong' : 'panel' }); if (wide) say(c, String(hit * base ** j), w - 6, y, { align: 'right', size: 12, ink: hit ? 'ink-strong' : 'ink-3', weight: hit ? 600 : 400 });
    }
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0], key[1], key[2], key[3]); }
    const parts = D.map((v, j) => v * base ** j).filter((v) => v), black = D.map((v, j) => [v, j + 1]).filter(([v]) => v), list = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]);
    out.innerHTML = base === 2 ? (parts.length ? `Strip${black.length > 1 ? 's' : ''} ${list(black.map(([, j]) => j))} turn${black.length > 1 ? '' : 's'} black. ${parts.length > 1 ? `${parts.join(' + ')} = ` : 'So it’s '}<b>bottle ${bad}</b>.` : 'No strip turns black. So it’s <b>bottle 0</b>, the only one without a drop anywhere.') : parts.length ? `${black.map(([v, j]) => `Strip ${j} turns black on day ${v}`).join('. ')}. ${D.map((v, j) => `${v} · ${3 ** j}`).join(' + ')} = <b>bottle ${bad}</b>.` : 'No strip turns black on either day. So it’s <b>bottle 0</b>.';
  }, () => (mode === 'one' ? 262 : 194));
  choices($('.seg', fig), mode, (v) => { mode = v; bad = v === 'one' ? 13 : 19; redraw(); });
}
