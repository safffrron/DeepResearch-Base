// A truth table with three propositions and any results, the formula from the proof, and a shortest one.

import { $, color, line, onCanvas, say } from '../kit.js';

const VARS = ['p', 'q', 'r'], bit = (row, v) => (row >> (2 - v)) & 1; // row 5 means p true, q false, r true
/** All terms that are true only where the table is true. A term gives each variable 1, 0 or nothing. */
export const terms = (table) => { const out = []; for (let code = 0; code < 27; code++) { const t = [Math.floor(code / 9), Math.floor(code / 3) % 3, code % 3].map((d) => (d === 2 ? null : d)), rows = [...Array(8).keys()].filter((r) => t.every((d, v) => d === null || d === bit(r, v))); if (rows.every((r) => table[r])) out.push({ t, rows, size: t.filter((d) => d !== null).length }); } return out; };
/** A shortest "or" of such terms: as few terms as possible, and then as few letters. */
export function shortest(table) {
  const all = terms(table), prime = all.filter((a) => !all.some((b) => b !== a && a.rows.every((r) => b.rows.includes(r)))), need = [...Array(8).keys()].filter((r) => table[r]); if (!need.length) return [];
  let best = null; for (let m = 1; m < 1 << prime.length; m++) { const pick = prime.filter((_, i) => (m >> i) & 1); if (best && pick.length > best.length) continue; if (!need.every((r) => pick.some((a) => a.rows.includes(r)))) continue; const cost = pick.reduce((s, a) => s + a.size, 0); if (!best || pick.length < best.length || cost < best.reduce((s, a) => s + a.size, 0)) best = pick; } return best.map((a) => a.t);
}
export const long = (table) => [...Array(8).keys()].filter((r) => table[r]).reverse().map((r) => [0, 1, 2].map((v) => bit(r, v)));
const write = (list) => (!list.length ? ['p \u2227 \u00acp'] : list.map((t) => { const s = t.map((d, v) => (d === null ? '' : (d ? '' : '\u00ac') + VARS[v])).filter(Boolean); return s.length ? (s.length > 1 && list.length > 1 ? `(${s.join(' \u2227 ')})` : s.join(' \u2227 ')) : 'p \u2228 \u00acp'; }));
export const letters = (list) => list.reduce((s, t) => s + t.filter((d) => d !== null).length, 0);
const TABLES = [(p, q, r) => p + q + r > 1, (p, q, r) => (p + q + r) % 2 === 1, (p, q) => !p || q], make = (f) => [...Array(8).keys()].map((r) => !!f(bit(r, 0), bit(r, 1), bit(r, 2)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), buttons = fig.querySelectorAll('.fig-controls > .button'), ROW = 28; let table = make(TABLES[0]), focus = -1, col = 300; const flip = (r) => { table[r] = !table[r]; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'); col = wide ? 290 : w; const X = (i) => 26 + i * (col - 110) / 3, Y = (r) => 46 + r * ROW, rx = col - 62; ['p', 'q', 'r'].forEach((v, i) => say(c, v, X(i), 14, { align: 'center', ink: 'ink-strong', size: 15, weight: 500 })); say(c, 'result', rx, 14, { align: 'center', ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [0, 28], [col, 28]);
    for (let k = 0; k < 8; k++) { const r = 7 - k, y = Y(k); for (let v = 0; v < 3; v++) { c.beginPath(); c.arc(X(v), y, 7, 0, 7); if (bit(r, v)) { c.fillStyle = blue; c.fill(); } else { c.strokeStyle = grey; c.lineWidth = 1.5; c.stroke(); } } c.fillStyle = table[r] ? amber : soft; c.fillRect(rx - 34, y - 11, 68, 22); if (focus === r) { c.strokeStyle = ink; c.lineWidth = 2.5; c.strokeRect(rx - 35, y - 12, 70, 24); } say(c, table[r] ? 'true' : 'false', rx, y + 0.5, { align: 'center', ink: table[r] ? 'panel' : 'ink-2', size: 13, weight: 500 }); }
    const x0 = wide ? col + 44 : 0, width = w - x0, put = (title, list, y) => { say(c, title, x0, y, { ink: 'ink-2', size: 13 }); c.font = '400 15px "IBM Plex Sans", sans-serif'; let x = x0, line2 = y + 26; list.forEach((s, i) => { const text = i ? `\u2228 ${s}` : s; c.font = '400 15px "IBM Plex Sans", sans-serif'; const wd = c.measureText(text).width; if (x > x0 && x + wd > x0 + width) { x = x0; line2 += 24; } say(c, text, x, line2, { ink: 'ink-strong', size: 15 }); x += wd + 7; }); return line2 + 38; }, a = long(table), b = shortest(table); let y = wide ? 14 : Y(8) + 14; y = put('One term for each true row', write(a), y); put('A shortest formula', write(b), y);
    out.innerHTML = a.length ? `The formula from the proof has <b>${a.length}</b> ${a.length === 1 ? 'term' : 'terms'} with ${letters(a)} letters. A shortest one has <b>${b.length}</b> with ${letters(b)}.` : 'Nowhere true. So the proof takes a formula that is always false.';
  }, (w) => (w >= 560 ? 275 : 510));
  const hit = (e) => { const q = canvas.getBoundingClientRect(), x = e.clientX - q.left, k = Math.round((e.clientY - q.top - 46) / ROW); return x > col - 104 && x < col && k >= 0 && k < 8 ? 7 - k : -1; }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) >= 0 ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const r = hit(e); if (r >= 0) flip(r); });
  canvas.after(...[7, 6, 5, 4, 3, 2, 1, 0].map((r) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `Row with ${VARS.map((v, i) => `${v} ${bit(r, i) ? 'true' : 'false'}`).join(', ')}. Press Enter to change the result.`); b.addEventListener('click', () => flip(r)); b.addEventListener('focus', () => { focus = r; redraw(); }); b.addEventListener('blur', () => { focus = -1; redraw(); }); return b; }));
  buttons.forEach((b, i) => b.addEventListener('click', () => { table = i < 3 ? make(TABLES[i]) : make(() => Math.random() < 0.5); redraw(); })); redraw();
}
