// Twelve coins, one of them false, and three weighings that are fixed beforehand. What the pans do spells the false coin.

import { $, choices, color, line, onCanvas, picks, say } from '../kit.js';

/** Where each of the coins 1 to 12 lies in the three weighings: L is the left pan, R the right one, and a dash means aside. */
export const ROWS = (() => { const T = [[[1, 2, 3, 4], [5, 6, 7, 8]], [[1, 5, 6, 7], [8, 10, 11, 12]], [[2, 5, 8, 10], [4, 7, 9, 12]]]; return Array.from({ length: 12 }, (_, i) => T.map(([l, r]) => (l.includes(i + 1) ? 'L' : r.includes(i + 1) ? 'R' : '-')).join('')); })();
const flip = (r) => r.replace(/[LR]/g, (s) => (s === 'L' ? 'R' : 'L'));
/** Which pan goes down in the three weighings (a dash means level) if the coin number i, from 1, is heavier or lighter. */
export const result = (i, heavy) => (heavy ? ROWS[i - 1] : flip(ROWS[i - 1]));
/** The coin and whether it's heavier, from the three results. */
export function decode(r) { const i = ROWS.indexOf(r), j = ROWS.indexOf(flip(r)); return i >= 0 ? [i + 1, true] : j >= 0 ? [j + 1, false] : null; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let bad = 7, heavy = true, spots = [], redraw = () => {};
  const chosen = picks(canvas, 'A coin, to make it the false one', () => spots, (i) => { bad = i; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, u = Math.min(46, (w - 4) / 12), x0 = (w - 12 * u) / 2, r = Math.min(15, u * 0.42), res = result(bad, heavy); spots = []; for (let i = 1; i <= 12; i++) { const x = x0 + (i - 0.5) * u; c.fillStyle = color(i === bad ? 'four' : 'panel-2'); c.beginPath(); c.arc(x, 20, r, 0, 7); c.fill(); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.stroke(); say(c, String(i), x, 20.5, { align: 'center', size: Math.min(13, r * 0.95), weight: 600, ink: i === bad ? 'panel' : 'ink-strong' }); spots.push([x0 + (i - 1) * u, 2, u, 36, i]); }
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] + 1, key[1], key[2] - 2, key[3]); }
    const W = wide ? w / 3 : w, H = wide ? 150 : 104; for (let k = 0; k < 3; k++) {
      const cx = wide ? (k + 0.5) * W : w * 0.42, y = 72 + (wide ? 0 : k * H), arm = wide ? W * 0.25 : w * 0.21, tilt = res[k] === 'L' ? 1 : res[k] === 'R' ? -1 : 0, d = 13 * tilt, base = y + (wide ? 74 : 58); c.strokeStyle = color('ink-2'); c.lineWidth = 2.5; line(c, [cx, y], [cx, base + 12]); line(c, [cx - 18, base + 12], [cx + 18, base + 12]); line(c, [cx - arm, y + d], [cx + arm, y - d]);
      [['L', -1], ['R', 1]].forEach(([s, q]) => { const x = cx + q * arm, py = y - q * d + (wide ? 44 : 34), coins = ROWS.map((t, i) => (t[k] === s ? i + 1 : 0)).filter(Boolean), g = Math.min(arm * 0.46, 21), R = Math.min(9.5, g * 0.47); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [x, y - q * d], [x - g * 2, py]); line(c, [x, y - q * d], [x + g * 2, py]); c.strokeStyle = color('ink-2'); c.lineWidth = 2.5; line(c, [x - g * 2, py], [x + g * 2, py]); coins.forEach((i, j) => { const X = x + (j - 1.5) * g; c.fillStyle = color(i === bad ? 'four' : 'panel'); c.beginPath(); c.arc(X, py - R - 1, R, 0, 7); c.fill(); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.stroke(); say(c, String(i), X, py - R - 0.5, { align: 'center', size: R * 1.05, weight: 600, ink: i === bad ? 'panel' : 'ink-strong' }); }); });
      const word = { L: 'left', R: 'right', '-': 'level' }[res[k]]; if (wide) say(c, `${k + 1}. ${word}`, cx, base + 32, { align: 'center', size: 14, weight: 600, ink: 'ink-strong' }); else { say(c, `${k + 1}. weighing`, w - 4, y + 6, { align: 'right', size: 11 }); say(c, word, w - 4, y + 24, { align: 'right', size: 15, weight: 600, ink: 'ink-strong' }); }
    }
    const [i, up] = decode(res), row = [...ROWS[i - 1]].map((s) => ({ L: 'left', R: 'right', '-': 'aside' })[s]).join(', '); out.innerHTML = `The pan that goes down: <b>${[...res].map((s) => ({ L: 'left', R: 'right', '-': 'neither' })[s]).join(', ')}</b>. Coin ${i} lies ${row}. ${up ? 'This is the same row' : 'This is just the opposite'}, so <b>coin ${i} is ${up ? 'heavier' : 'lighter'}</b>.`;
  }, (w) => (w >= 560 ? 196 : 72 + 3 * 104 - 20));
  choices($('.seg', fig), 'heavy', (v) => { heavy = v === 'heavy'; redraw(); });
}
