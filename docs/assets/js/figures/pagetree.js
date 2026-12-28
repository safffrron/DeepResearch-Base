// An address of 48 bits is a way through a tree: four times 9 bits choose an entry in a table with 512 entries, and the last 12 bits a byte in the page.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';

export const FAN = 512, PAGE = 4096;
/** The four numbers of entries and the place in the page. */
export function split(address) { const out = [address % PAGE]; let p = Math.floor(address / PAGE); for (let k = 0; k < 4; k++) { out.unshift(p % FAN); p = Math.floor(p / FAN); } return out; }
export const join = (parts) => parts.slice(0, 4).reduce((s, x) => s * FAN + x, 0) * PAGE + parts[4];
/** How many pages and how many tables of each level are needed for so many bytes in one piece, beginning at 0. */
export function need(bytes) { const pages = Math.ceil(bytes / PAGE), tables = []; let n = pages; for (let k = 0; k < 4; k++) { n = Math.ceil(n / FAN); tables.unshift(n); } return { pages, tables, all: tables.reduce((s, x) => s + x, 0) }; }
const big = (b) => { const u = ['bytes', 'KB', 'MB', 'GB', 'TB']; let k = 0; while (b >= 1024 && k < 4) { b /= 1024; k++; } return `${b < 10 && b % 1 ? b.toFixed(1) : Math.round(b)} ${u[k]}`; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, other] = $$('.fig-controls > .button', fig); let at = join([7, 300, 45, 510, 1234]), e = 30, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const parts = split(at), inks = ['one', 'two', 'three', 'four', 'ink-2'], wide = w >= 560, cut = [9, 9, 9, 9, 12]; let x = 0; say(c, 'the address, 48 bits', 0, 9, { size: 12 }); cut.forEach((b, i) => { const W = (b / 48) * w; c.fillStyle = color(inks[i]); c.globalAlpha = 0.88; c.fillRect(x, 20, W - 2, 30); c.globalAlpha = 1; say(c, wide ? parts[i].toString(2).padStart(b, '0') : parts[i], x + W / 2 - 1, 35.5, { align: 'center', size: wide ? 13 : 13.5, weight: 600, ink: 'panel' }); if (wide) say(c, i < 4 ? `entry ${parts[i]}` : `byte ${parts[i]}`, x + W / 2 - 1, 62, { align: 'center', size: 12 }); x += W; });
    const y0 = wide ? 90 : 76, H = 128, n = 5, gap = wide ? 44 : 18, W = (w - gap * (n - 1)) / n; for (let i = 0; i < n; i++) { const X = i * (W + gap), f = i < 4 ? parts[i] / 511 : parts[4] / 4095, y = y0 + 4 + f * (H - 14); c.strokeStyle = color(inks[i]); c.lineWidth = 1.75; c.strokeRect(X + 1, y0, W - 2, H); c.fillStyle = color(inks[i]); c.globalAlpha = 0.88; c.fillRect(X + 1, y, W - 2, 6); c.globalAlpha = 1; if (i < 4) { c.strokeStyle = c.fillStyle = color(inks[i]); c.lineWidth = 2; c.beginPath(); c.moveTo(X + W, y + 3); c.bezierCurveTo(X + W + gap / 2, y + 3, X + W + gap / 2, y0 + 3, X + W + gap - 5, y0 + 3); c.stroke(); c.beginPath(); c.moveTo(X + W + gap - 1, y0 + 3); c.lineTo(X + W + gap - 8, y0 - 1.5); c.lineTo(X + W + gap - 8, y0 + 7.5); c.closePath(); c.fill(); } say(c, i < 4 ? (wide ? `table ${i + 1}` : `${i + 1}`) : wide ? 'the page' : 'page', X + W / 2, y0 + H + 13, { align: 'center', size: 12, weight: 600, ink: 'ink-strong' }); }
    const b = 2 ** e, { pages, tables, all } = need(b), share = (100 * all * PAGE) / b; out.innerHTML = `To find this byte, the processor first has to read <b>four entries</b>. For ${big(b)} of memory one needs ${pages.toLocaleString('en-US')} page${pages > 1 ? 's' : ''}, and ${tables.map((t) => t.toLocaleString('en-US')).join(' + ')} tables with ${big(all * PAGE)}. That’s ${share >= 1 ? Math.round(share).toLocaleString('en-US') : share.toFixed(2)}% on top.`;
  }, (w) => (w >= 560 ? 90 : 76) + 128 + 24);
  next.addEventListener('click', () => { at = (at + PAGE) % 2 ** 48; redraw(); }); other.addEventListener('click', () => { at = join([0, 0, 0, 0].map(() => Math.floor(Math.random() * FAN)).concat(Math.floor(Math.random() * PAGE))); redraw(); }); slider($('.slider', fig), (v) => { e = v; if (ready) redraw(); }, (v) => big(2 ** v)); ready = true; redraw();
}
